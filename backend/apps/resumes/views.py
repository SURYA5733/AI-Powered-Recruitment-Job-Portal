from rest_framework import views, status, generics, permissions
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Resume
from .serializers import ResumeSerializer
from services.nlp_engine import extract_text_from_pdf, extract_skills_from_text, extract_contact_info, extract_experience_years
from apps.authentication.permissions import IsJobSeeker

class ResumeUploadView(views.APIView):
    permission_classes = [IsJobSeeker]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, format=None):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'error': 'No file was provided.'}, status=status.HTTP_400_BAD_REQUEST)

        if not file_obj.name.lower().endswith('.pdf'):
            return Response({'error': 'Only PDF format is supported.'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Parse text from uploaded PDF
        extracted_text = extract_text_from_pdf(file_obj)

        # 2. Extract NLP entities and skills
        skills = extract_skills_from_text(extracted_text)
        contacts = extract_contact_info(extracted_text)
        exp_years = extract_experience_years(extracted_text)

        # Reset older primary resumes if this is primary
        Resume.objects.filter(user=request.user).update(is_primary=False)

        resume = Resume.objects.create(
            user=request.user,
            file=file_obj,
            file_name=file_obj.name,
            parsed_text=extracted_text,
            extracted_skills=skills,
            extracted_experience_years=exp_years,
            extracted_email=contacts.get('email'),
            extracted_phone=contacts.get('phone'),
            is_primary=True
        )

        serializer = ResumeSerializer(resume, context={'request': request})
        return Response({
            'message': 'Resume uploaded and analyzed successfully!',
            'resume': serializer.data,
            'summary': {
                'skills_count': len(skills),
                'detected_skills': skills,
                'detected_experience': exp_years,
                'contact': contacts
            }
        }, status=status.HTTP_201_CREATED)

class MyResumesView(generics.ListAPIView):
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Resume.objects.filter(user=self.request.user)

class ResumeDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = ResumeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_recruiter() or user.is_admin_role():
            return Resume.objects.all()
        return Resume.objects.filter(user=user)
