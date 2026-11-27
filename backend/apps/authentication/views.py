from rest_framework import generics, status, views
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    CustomTokenObtainPairSerializer,
    JobSeekerProfileSerializer,
    RecruiterProfileSerializer
)

User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class ProfileView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        user = request.user
        # Update basic user fields
        for field in ['first_name', 'last_name', 'phone']:
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()

        # Update specific profile fields
        if user.role == 'JOB_SEEKER' and hasattr(user, 'seeker_profile'):
            profile_serializer = JobSeekerProfileSerializer(user.seeker_profile, data=request.data, partial=True)
            if profile_serializer.is_valid():
                profile_serializer.save()
        elif user.role == 'RECRUITER' and hasattr(user, 'recruiter_profile'):
            profile_serializer = RecruiterProfileSerializer(user.recruiter_profile, data=request.data, partial=True)
            if profile_serializer.is_valid():
                profile_serializer.save()

        return Response(UserSerializer(user).data)
