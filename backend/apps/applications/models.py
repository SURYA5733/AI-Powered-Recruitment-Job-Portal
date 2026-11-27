from django.db import models
from django.conf import settings

class Application(models.Model):
    STATUS_CHOICES = (
        ('APPLIED', 'Applied'),
        ('REVIEWING', 'Under Review'),
        ('SHORTLISTED', 'Shortlisted'),
        ('REJECTED', 'Rejected'),
        ('HIRED', 'Hired'),
    )

    job = models.ForeignKey('jobs.Job', on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='applications')
    resume = models.ForeignKey('resumes.Resume', on_delete=models.SET_NULL, null=True, related_name='applications')
    cover_letter = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='APPLIED')

    # AI Match Score Attributes
    match_score = models.FloatField(default=0.0)
    skill_match_score = models.FloatField(default=0.0)
    semantic_score = models.FloatField(default=0.0)
    experience_score = models.FloatField(default=0.0)
    matched_skills = models.JSONField(default=list, blank=True)
    missing_skills = models.JSONField(default=list, blank=True)
    ai_recommendation = models.CharField(max_length=100, default='Pending Analysis')

    # Recruiter Evaluation Notes & Rating
    recruiter_notes = models.TextField(blank=True, default='')
    recruiter_rating = models.IntegerField(default=0, help_text="Rating from 1 to 5")

    applied_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('job', 'applicant')
        ordering = ['-match_score', '-applied_at']

    def __str__(self):
        return f"{self.applicant.username} -> {self.job.title} ({self.match_score}%)"
