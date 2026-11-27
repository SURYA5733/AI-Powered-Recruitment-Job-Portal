from django.contrib import admin
from .models import Application

@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('applicant', 'job', 'match_score', 'status', 'recruiter_rating', 'ai_recommendation', 'applied_at')
    list_filter = ('status', 'recruiter_rating', 'applied_at')
    search_fields = ('applicant__username', 'applicant__email', 'job__title', 'job__company_name')
    readonly_fields = ('match_score', 'skill_match_score', 'semantic_score', 'experience_score', 'matched_skills', 'missing_skills', 'applied_at', 'updated_at')
