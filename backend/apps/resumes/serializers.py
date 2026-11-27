from rest_framework import serializers
from .models import Resume

class ResumeSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source='user.get_full_name')

    class Meta:
        model = Resume
        fields = [
            'id', 'user', 'user_name', 'file', 'file_name', 'parsed_text',
            'extracted_skills', 'extracted_experience_years',
            'extracted_email', 'extracted_phone', 'is_primary',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'user', 'user_name', 'parsed_text', 'extracted_skills',
            'extracted_experience_years', 'extracted_email', 'extracted_phone',
            'created_at', 'updated_at'
        ]

class ResumeUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = ['id', 'file']
