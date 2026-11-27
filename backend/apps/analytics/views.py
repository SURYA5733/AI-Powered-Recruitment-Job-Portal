from rest_framework import views, status, permissions
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from django.db.models import Count, Avg
from apps.jobs.models import Job
from apps.applications.models import Application
from apps.authentication.permissions import IsAdminRole, IsRecruiter
from collections import Counter

User = get_user_model()

class AdminAnalyticsView(views.APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        total_users = User.objects.count()
        total_seekers = User.objects.filter(role='JOB_SEEKER').count()
        total_recruiters = User.objects.filter(role='RECRUITER').count()

        total_jobs = Job.objects.count()
        active_jobs = Job.objects.filter(is_active=True).count()

        total_applications = Application.objects.count()
        avg_score = Application.objects.aggregate(avg=Avg('match_score'))['avg'] or 0.0

        status_counts = dict(
            Application.objects.values('status')
            .annotate(count=Count('id'))
            .values_list('status', 'count')
        )

        # Top skills aggregation
        all_skills = []
        for job in Job.objects.filter(is_active=True):
            if isinstance(job.required_skills, list):
                all_skills.extend([s.title() for s in job.required_skills if s])

        skill_counts = Counter(all_skills).most_common(10)
        top_skills = [{"skill": k, "count": v} for k, v in skill_counts]

        # Top jobs by applications
        popular_jobs = (
            Job.objects.annotate(app_count=Count('applications'))
            .order_by('-app_count')[:5]
            .values('id', 'title', 'company_name', 'app_count')
        )

        return Response({
            'overview': {
                'total_users': total_users,
                'total_seekers': total_seekers,
                'total_recruiters': total_recruiters,
                'total_jobs': total_jobs,
                'active_jobs': active_jobs,
                'total_applications': total_applications,
                'average_match_score': round(avg_score, 1),
            },
            'status_distribution': status_counts,
            'top_in_demand_skills': top_skills,
            'popular_jobs': list(popular_jobs),
        })

class RecruiterAnalyticsView(views.APIView):
    permission_classes = [IsRecruiter]

    def get(self, request):
        user = request.user
        recruiter_jobs = Job.objects.filter(recruiter=user)
        job_ids = recruiter_jobs.values_list('id', flat=True)

        applications = Application.objects.filter(job_id__in=job_ids)
        total_candidates = applications.count()

        avg_score = applications.aggregate(avg=Avg('match_score'))['avg'] or 0.0

        status_counts = dict(
            applications.values('status')
            .annotate(count=Count('id'))
            .values_list('status', 'count')
        )

        # Tier breakdown
        high_matches = applications.filter(match_score__gte=75).count()
        medium_matches = applications.filter(match_score__gte=50, match_score__lt=75).count()
        low_matches = applications.filter(match_score__lt=50).count()

        shortlisted = status_counts.get('SHORTLISTED', 0)
        shortlist_rate = round((shortlisted / total_candidates * 100), 1) if total_candidates > 0 else 0.0

        return Response({
            'total_jobs_posted': recruiter_jobs.count(),
            'active_jobs': recruiter_jobs.filter(is_active=True).count(),
            'total_applicants': total_candidates,
            'average_match_score': round(avg_score, 1),
            'shortlist_rate': shortlist_rate,
            'candidate_quality': {
                'high_match_count': high_matches,
                'medium_match_count': medium_matches,
                'low_match_count': low_matches,
            },
            'status_distribution': status_counts
        })
