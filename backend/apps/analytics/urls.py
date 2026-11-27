from django.urls import path
from .views import AdminAnalyticsView, RecruiterAnalyticsView

urlpatterns = [
    path('admin/', AdminAnalyticsView.as_view(), name='admin-analytics'),
    path('recruiter/', RecruiterAnalyticsView.as_view(), name='recruiter-analytics'),
]
