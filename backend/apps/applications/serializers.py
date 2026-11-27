from rest_framework import serializers
from .models import Application
from apps.jobs.serializers import JobSerializer
from apps.resumes.serializers import ResumeSerializer
from apps.authentication.serializers import UserSerializer

class ApplicationSerializer(serializers.ModelSerializer):
    job_details = JobSerializer(source='job', read_only=True)
    applicant_details = UserSerializer(source='applicant', read_only=True)
    resume_file_url = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_details', 'applicant', 'applicant_details',
            'resume', 'resume_file_url', 'cover_letter', 'status',
            'match_score', 'skill_match_score', 'semantic_score',
            'experience_score', 'matched_skills', 'missing_skills',
            'ai_recommendation', 'recruiter_notes', 'recruiter_rating',
            'applied_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'applicant', 'match_score', 'skill_match_score',
            'semantic_score', 'experience_score', 'matched_skills',
            'missing_skills', 'ai_recommendation', 'applied_at', 'updated_at'
        ]

    def get_resume_file_url(self, obj):
        if obj.resume and obj.resume.file:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.resume.file.url)
            return obj.resume.file.url
        return None

class ApplyJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ['job', 'resume', 'cover_letter']

class UpdateStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ['status']

class UpdateReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ['recruiter_notes', 'recruiter_rating', 'status']
