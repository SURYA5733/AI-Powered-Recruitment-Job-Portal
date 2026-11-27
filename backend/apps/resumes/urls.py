from django.urls import path
from .views import ResumeUploadView, MyResumesView, ResumeDetailView

urlpatterns = [
    path('upload/', ResumeUploadView.as_view(), name='resume-upload'),
    path('my-resumes/', MyResumesView.as_view(), name='my-resumes'),
    path('<int:pk>/', ResumeDetailView.as_view(), name='resume-detail'),
]
