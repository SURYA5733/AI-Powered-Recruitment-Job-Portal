from rest_framework import generics, permissions, status, views
from rest_framework.response import Response
from django.db.models import Q
from .models import Job, Skill, SavedJob
from .serializers import JobSerializer, SkillSerializer, SavedJobSerializer
from apps.authentication.permissions import IsRecruiter, IsJobSeeker, IsRecruiterOrAdmin
from apps.resumes.models import Resume
from services.nlp_engine import calculate_match

class JobListCreateView(generics.ListCreateAPIView):
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsRecruiterOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = Job.objects.filter(is_active=True)
        search_query = self.request.query_params.get('search', None)
        location = self.request.query_params.get('location', None)
        job_type = self.request.query_params.get('job_type', None)
        skill = self.request.query_params.get('skill', None)

        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) |
                Q(company_name__icontains=search_query) |
                Q(description__icontains=search_query)
            )
        if location:
            queryset = queryset.filter(location__icontains=location)
        if job_type:
            queryset = queryset.filter(job_type=job_type)
        if skill:
            queryset = queryset.filter(required_skills__icontains=skill)

        return queryset

class JobDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save()

class RecruiterJobsView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsRecruiterOrAdmin]

    def get_queryset(self):
        user = self.request.user
        if hasattr(user, 'is_admin_role') and user.is_admin_role():
            return Job.objects.all()
        return Job.objects.filter(recruiter=user)

class ToggleSaveJobView(views.APIView):
    permission_classes = [IsJobSeeker]

    def post(self, request, pk):
        try:
            job = Job.objects.get(pk=pk, is_active=True)
        except Job.DoesNotExist:
            return Response({'error': 'Job not found.'}, status=status.HTTP_404_NOT_FOUND)

        saved_item = SavedJob.objects.filter(user=request.user, job=job).first()
        if saved_item:
            saved_item.delete()
            return Response({'saved': False, 'message': 'Job removed from saved bookmarks.'})
        else:
            SavedJob.objects.create(user=request.user, job=job)
            return Response({'saved': True, 'message': 'Job saved to bookmarks!'})

class SavedJobsListView(generics.ListAPIView):
    serializer_class = SavedJobSerializer
    permission_classes = [IsJobSeeker]

    def get_queryset(self):
        return SavedJob.objects.filter(user=self.request.user).select_related('job')

class RecommendedJobsView(views.APIView):
    """
    Ranks active vacancies against the job seeker's active resume
    and returns top AI-recommended job opportunities.
    """
    permission_classes = [IsJobSeeker]

    def get(self, request):
        user = request.user
        resume = Resume.objects.filter(user=user, is_primary=True).first()
        if not resume:
            resume = Resume.objects.filter(user=user).first()

        if not resume or not resume.parsed_text:
            return Response({
                'message': 'Upload a resume first to see personalized AI job recommendations.',
                'recommended_jobs': []
            })

        active_jobs = Job.objects.filter(is_active=True)
        ranked = []

        for job in active_jobs:
            match = calculate_match(
                resume_text=resume.parsed_text,
                resume_skills=resume.extracted_skills,
                job_description=job.description,
                required_skills=job.required_skills,
                min_experience=job.min_experience
            )
            serializer = JobSerializer(job, context={'request': request})
            ranked.append({
                'job': serializer.data,
                'match_score': match['overall_score'],
                'recommendation': match['recommendation'],
                'matched_skills_count': len(match['matched_skills']),
                'skill_gap_advice': match.get('skill_gap_advice')
            })

        ranked.sort(key=lambda x: x['match_score'], reverse=True)
        return Response({
            'recommended_jobs': ranked[:6],
            'resume_used': resume.file_name
        })

class SkillListView(generics.ListAPIView):
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    permission_classes = [permissions.AllowAny]
