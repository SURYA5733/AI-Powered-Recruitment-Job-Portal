from rest_framework import serializers
from .models import Job, Skill, SavedJob

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = ['id', 'name', 'category']

class JobSerializer(serializers.ModelSerializer):
    recruiter_name = serializers.ReadOnlyField(source='recruiter.get_full_name')
    recruiter_email = serializers.ReadOnlyField(source='recruiter.email')
    applications_count = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'recruiter', 'recruiter_name', 'recruiter_email', 'title',
            'company_name', 'location', 'job_type', 'experience_level',
            'min_experience', 'description', 'required_skills',
            'salary_min', 'salary_max', 'is_active', 'applications_count',
            'is_saved', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'recruiter', 'created_at', 'updated_at', 'applications_count', 'is_saved']

    def get_applications_count(self, obj):
        return obj.applications.count() if hasattr(obj, 'applications') else 0

    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.saved_by_users.filter(user=request.user).exists()
        return False

    def create(self, validated_data):
        user = self.context['request'].user
        validated_data['recruiter'] = user
        if not validated_data.get('company_name') and hasattr(user, 'recruiter_profile'):
            validated_data['company_name'] = user.recruiter_profile.company_name or 'Hiring Company'
        return super().create(validated_data)

class SavedJobSerializer(serializers.ModelSerializer):
    job_details = JobSerializer(source='job', read_only=True)

    class Meta:
        model = SavedJob
        fields = ['id', 'job', 'job_details', 'created_at']
        read_only_fields = ['id', 'created_at']
