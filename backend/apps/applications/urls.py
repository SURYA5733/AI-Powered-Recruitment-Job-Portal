from django.urls import path
from .views import (
    ApplyJobView,
    CalculateMatchPreviewView,
    MyApplicationsView,
    RecruiterApplicationsView,
    UpdateApplicationStatusView,
    UpdateApplicationReviewView,
    ExportCandidatesCSVView
)

urlpatterns = [
    path('apply/', ApplyJobView.as_view(), name='apply-job'),
    path('preview-match/', CalculateMatchPreviewView.as_view(), name='preview-match'),
    path('my-applications/', MyApplicationsView.as_view(), name='my-applications'),
    path('recruiter-candidates/', RecruiterApplicationsView.as_view(), name='recruiter-candidates'),
    path('export-csv/', ExportCandidatesCSVView.as_view(), name='export-candidates-csv'),
    path('<int:pk>/status/', UpdateApplicationStatusView.as_view(), name='update-application-status'),
    path('<int:pk>/review/', UpdateApplicationReviewView.as_view(), name='update-application-review'),
]
