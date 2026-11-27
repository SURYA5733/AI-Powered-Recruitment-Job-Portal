from django.urls import path
from .views import (
    JobListCreateView,
    JobDetailView,
    RecruiterJobsView,
    SkillListView,
    ToggleSaveJobView,
    SavedJobsListView,
    RecommendedJobsView
)

urlpatterns = [
    path('', JobListCreateView.as_view(), name='job-list-create'),
    path('my-jobs/', RecruiterJobsView.as_view(), name='recruiter-jobs'),
    path('skills/', SkillListView.as_view(), name='skill-list'),
    path('saved/', SavedJobsListView.as_view(), name='saved-jobs-list'),
    path('recommended/', RecommendedJobsView.as_view(), name='recommended-jobs'),
    path('<int:pk>/', JobDetailView.as_view(), name='job-detail'),
    path('<int:pk>/save/', ToggleSaveJobView.as_view(), name='toggle-save-job'),
]
