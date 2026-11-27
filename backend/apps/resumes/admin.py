from django.contrib import admin
from .models import Resume

@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ('user', 'file_name', 'extracted_experience_years', 'extracted_email', 'extracted_phone', 'is_primary', 'created_at')
    list_filter = ('is_primary', 'created_at')
    search_fields = ('user__username', 'file_name', 'parsed_text', 'extracted_email')
