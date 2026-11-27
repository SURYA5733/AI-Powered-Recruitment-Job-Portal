import csv
from django.http import HttpResponse
from rest_framework import generics, status, views, permissions
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Application
from .serializers import ApplicationSerializer, ApplyJobSerializer, UpdateStatusSerializer, UpdateReviewSerializer
from apps.jobs.models import Job
from apps.resumes.models import Resume
from apps.authentication.permissions import IsJobSeeker, IsRecruiter, IsAdminRole, IsRecruiterOrAdmin
from services.nlp_engine import calculate_match

class ApplyJobView(views.APIView):
    permission_classes = [IsJobSeeker]

    def post(self, request, *args, **kwargs):
        job_id = request.data.get('job')
        resume_id = request.data.get('resume')
        cover_letter = request.data.get('cover_letter', '')

        job = get_object_or_404(Job, id=job_id, is_active=True)

        if Application.objects.filter(job=job, applicant=request.user).exists():
            return Response({'error': 'You have already applied for this position.'}, status=status.HTTP_400_BAD_REQUEST)

        # Get resume
        if resume_id:
            resume = get_object_or_404(Resume, id=resume_id, user=request.user)
        else:
            resume = Resume.objects.filter(user=request.user, is_primary=True).first()
            if not resume:
                resume = Resume.objects.filter(user=request.user).first()

        if not resume:
            return Response({'error': 'Please upload a resume first before applying.'}, status=status.HTTP_400_BAD_REQUEST)

        # Execute AI Match Calculation
        match_result = calculate_match(
            resume_text=resume.parsed_text,
            resume_skills=resume.extracted_skills,
            job_description=job.description,
            required_skills=job.required_skills,
            min_experience=job.min_experience
        )

        application = Application.objects.create(
            job=job,
            applicant=request.user,
            resume=resume,
            cover_letter=cover_letter,
            status='APPLIED',
            match_score=match_result['overall_score'],
            skill_match_score=match_result['skill_score'],
            semantic_score=match_result['semantic_score'],
            experience_score=match_result['experience_score'],
            matched_skills=match_result['matched_skills'],
            missing_skills=match_result['missing_skills'],
            ai_recommendation=match_result['recommendation']
        )

        serializer = ApplicationSerializer(application, context={'request': request})
        return Response({
            'message': 'Application submitted successfully!',
            'application': serializer.data,
            'match_analysis': match_result
        }, status=status.HTTP_201_CREATED)

class CalculateMatchPreviewView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        job_id = request.data.get('job_id')
        resume_id = request.data.get('resume_id')

        job = get_object_or_404(Job, id=job_id)

        if resume_id:
            resume = get_object_or_404(Resume, id=resume_id, user=request.user)
        else:
            resume = Resume.objects.filter(user=request.user).order_by('-is_primary', '-created_at').first()

        if not resume:
            return Response({'error': 'No resume found for analysis. Please upload a resume first.'}, status=status.HTTP_400_BAD_REQUEST)

        match_result = calculate_match(
            resume_text=resume.parsed_text,
            resume_skills=resume.extracted_skills,
            job_description=job.description,
            required_skills=job.required_skills,
            min_experience=job.min_experience
        )

        return Response({
            'job_id': job.id,
            'job_title': job.title,
            'company': job.company_name,
            'analysis': match_result
        })

class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsJobSeeker]

    def get_queryset(self):
        return Application.objects.filter(applicant=self.request.user).select_related('job', 'resume')

class RecruiterApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsRecruiterOrAdmin]

    def get_queryset(self):
        user = self.request.user
        job_id = self.request.query_params.get('job_id')
        status_param = self.request.query_params.get('status')
        min_score = self.request.query_params.get('min_score')

        # Admin sees all candidate applications across all jobs; Recruiter sees only their posted jobs
        if hasattr(user, 'is_admin_role') and user.is_admin_role():
            queryset = Application.objects.all().select_related('job', 'applicant', 'resume')
        else:
            queryset = Application.objects.filter(job__recruiter=user).select_related('job', 'applicant', 'resume')

        if job_id:
            queryset = queryset.filter(job_id=job_id)
        if status_param:
            queryset = queryset.filter(status=status_param)
        if min_score:
            try:
                queryset = queryset.filter(match_score__gte=float(min_score))
            except ValueError:
                pass

        return queryset.order_by('-match_score', '-applied_at')

class UpdateApplicationReviewView(views.APIView):
    permission_classes = [IsRecruiterOrAdmin]

    def patch(self, request, pk):
        user = request.user
        if hasattr(user, 'is_admin_role') and user.is_admin_role():
            app = get_object_or_404(Application, pk=pk)
        else:
            app = get_object_or_404(Application, pk=pk, job__recruiter=user)

        if 'recruiter_notes' in request.data:
            app.recruiter_notes = request.data['recruiter_notes']
        if 'recruiter_rating' in request.data:
            try:
                app.recruiter_rating = max(0, min(5, int(request.data['recruiter_rating'])))
            except ValueError:
                pass
        if 'status' in request.data and request.data['status'] in dict(Application.STATUS_CHOICES):
            app.status = request.data['status']

        app.save()
        return Response(ApplicationSerializer(app, context={'request': request}).data)

class UpdateApplicationStatusView(generics.UpdateAPIView):
    queryset = Application.objects.all()
    serializer_class = UpdateStatusSerializer
    permission_classes = [IsRecruiterOrAdmin]

    def patch(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user

        if instance.job.recruiter != user and not (hasattr(user, 'is_admin_role') and user.is_admin_role()):
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        new_status = request.data.get('status')
        if new_status not in dict(Application.STATUS_CHOICES):
            return Response({'error': f'Invalid status. Choices are: {list(dict(Application.STATUS_CHOICES).keys())}'}, status=status.HTTP_400_BAD_REQUEST)

        instance.status = new_status
        instance.save()
        return Response(ApplicationSerializer(instance, context={'request': request}).data)

class ExportCandidatesCSVView(views.APIView):
    permission_classes = [IsRecruiterOrAdmin]

    def get(self, request):
        user = request.user
        job_id = request.query_params.get('job_id')

        if hasattr(user, 'is_admin_role') and user.is_admin_role():
            queryset = Application.objects.all().select_related('job', 'applicant', 'resume')
        else:
            queryset = Application.objects.filter(job__recruiter=user).select_related('job', 'applicant', 'resume')

        if job_id:
            queryset = queryset.filter(job_id=job_id)

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="candidates_export.csv"'

        writer = csv.writer(response)
        writer.writerow([
            'Candidate Name', 'Email', 'Phone', 'Job Title', 'Company',
            'AI Match Score (%)', 'AI Recommendation', 'Status',
            'Recruiter Rating (1-5)', 'Recruiter Notes', 'Matched Skills', 'Applied Date'
        ])

        for app in queryset:
            name = f"{app.applicant.first_name} {app.applicant.last_name}".strip() or app.applicant.username
            writer.writerow([
                name,
                app.applicant.email,
                app.applicant.phone or '',
                app.job.title,
                app.job.company_name,
                f"{app.match_score}%",
                app.ai_recommendation,
                app.status,
                app.recruiter_rating,
                app.recruiter_notes,
                ', '.join(app.matched_skills or []),
                app.applied_at.strftime('%Y-%m-%d %H:%M')
            ])

        return response
