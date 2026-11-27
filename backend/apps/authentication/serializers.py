from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from .models import JobSeekerProfile, RecruiterProfile

User = get_user_model()

class JobSeekerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobSeekerProfile
        fields = ['headline', 'bio', 'location', 'github_url', 'linkedin_url', 'portfolio_url']

class RecruiterProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecruiterProfile
        fields = ['company_name', 'company_website', 'company_description', 'designation', 'location']

class UserSerializer(serializers.ModelSerializer):
    seeker_profile = JobSeekerProfileSerializer(read_only=True)
    recruiter_profile = RecruiterProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'seeker_profile', 'recruiter_profile']
        read_only_fields = ['id', 'role']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    company_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'role', 'phone', 'company_name']

    def create(self, validated_data):
        company_name = validated_data.pop('company_name', '')
        password = validated_data.pop('password')
        role = validated_data.get('role', 'JOB_SEEKER')

        user = User.objects.create_user(password=password, **validated_data)

        if role == 'JOB_SEEKER':
            JobSeekerProfile.objects.create(user=user)
        elif role == 'RECRUITER':
            RecruiterProfile.objects.create(user=user, company_name=company_name or 'Hiring Organization')
        elif role == 'ADMIN':
            user.is_staff = True
            user.save()

        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'role': self.user.role,
        }
        return data
