from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.jobs.models import Job, Skill
from apps.resumes.models import Resume
from apps.applications.models import Application
from apps.authentication.models import JobSeekerProfile, RecruiterProfile
from services.nlp_engine import calculate_match

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds sample users, jobs, resumes, and applications for testing AI matching'

    def handle(self, *args, **kwargs):
        self.stdout.write("Starting database seeding...")

        # 1. Create Admin
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@talentai.com',
                'role': 'ADMIN',
                'first_name': 'System',
                'last_name': 'Administrator',
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write("Created Admin: admin / admin123")

        # 2. Create Recruiters
        recruiter1, created = User.objects.get_or_create(
            username='sarah_recruiter',
            defaults={
                'email': 'sarah@cloudscale.io',
                'role': 'RECRUITER',
                'first_name': 'Sarah',
                'last_name': 'Jenkins',
            }
        )
        if created:
            recruiter1.set_password('recruiter123')
            recruiter1.save()
            RecruiterProfile.objects.create(
                user=recruiter1,
                company_name='CloudScale Systems',
                company_website='https://cloudscale.io',
                company_description='Leading cloud-native software and AI infrastructure solutions provider.',
                designation='Senior Technical Talent Partner',
                location='San Francisco, CA'
            )
            self.stdout.write("Created Recruiter: sarah_recruiter / recruiter123")

        # 3. Create Job Seekers
        seeker1, created = User.objects.get_or_create(
            username='alex_dev',
            defaults={
                'email': 'alex.dev@gmail.com',
                'role': 'JOB_SEEKER',
                'first_name': 'Alex',
                'last_name': 'Rivera',
                'phone': '+1-555-019-2831'
            }
        )
        if created:
            seeker1.set_password('seeker123')
            seeker1.save()
            JobSeekerProfile.objects.create(
                user=seeker1,
                headline='Full Stack Python & React Engineer',
                bio='Passionate developer with 4 years of experience building scalable REST APIs and modern React frontends.',
                location='Austin, TX',
                github_url='https://github.com/alexrivera',
                linkedin_url='https://linkedin.com/in/alexrivera'
            )
            self.stdout.write("Created Seeker: alex_dev / seeker123")

        # 4. Create Skills
        sample_skills = [
            ("Python", "Programming"), ("Django", "Backend"), ("React", "Frontend"),
            ("PostgreSQL", "Database"), ("Docker", "DevOps"), ("NLP", "AI/ML"),
            ("TypeScript", "Programming"), ("FastAPI", "Backend"), ("AWS", "Cloud"),
            ("Kubernetes", "DevOps"), ("Redis", "Database"), ("GraphQL", "API")
        ]
        for name, category in sample_skills:
            Skill.objects.get_or_create(name=name, defaults={'category': category})

        # 5. Create Sample Jobs
        job1, created = Job.objects.get_or_create(
            title='Senior Full-Stack Python & React Developer',
            recruiter=recruiter1,
            defaults={
                'company_name': 'CloudScale Systems',
                'location': 'Remote / San Francisco, CA',
                'job_type': 'FULL_TIME',
                'experience_level': 'SENIOR',
                'min_experience': 4,
                'description': (
                    "We are seeking an experienced Full Stack Developer to build our next-generation cloud analytics platform. "
                    "You will design high-throughput REST APIs using Python and Django REST Framework, while developing "
                    "responsive, high-performance dashboards using React. Experience with PostgreSQL, Docker containerization, "
                    "and NLP or AI integration is strongly preferred."
                ),
                'required_skills': ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'REST APIs'],
                'salary_min': 120000.00,
                'salary_max': 155000.00,
                'is_active': True
            }
        )

        job2, created = Job.objects.get_or_create(
            title='AI & NLP Backend Engineer',
            recruiter=recruiter1,
            defaults={
                'company_name': 'CloudScale Systems',
                'location': 'New York, NY',
                'job_type': 'FULL_TIME',
                'experience_level': 'MID',
                'min_experience': 2,
                'description': (
                    "Looking for a Machine Learning / NLP Engineer to lead resume and document understanding pipelines. "
                    "Responsibilities include building text extraction workflows, sentence transformer vector embeddings, "
                    "and microservices deployed on AWS with Docker."
                ),
                'required_skills': ['Python', 'NLP', 'Docker', 'PostgreSQL', 'AWS', 'Machine Learning'],
                'salary_min': 110000.00,
                'salary_max': 140000.00,
                'is_active': True
            }
        )

        # 6. Create Sample Resume for Seeker
        alex_resume_text = """
        ALEX RIVERA
        Full Stack Engineer | alex.dev@gmail.com | (555) 019-2831 | Austin, TX
        GitHub: github.com/alexrivera | LinkedIn: linkedin.com/in/alexrivera

        PROFESSIONAL SUMMARY:
        Versatile Full Stack Developer with 4 years of hands-on experience building scalable web applications.
        Strong background in Python, Django REST Framework, PostgreSQL, and modern React.js.
        Experienced in containerizing services with Docker and deploying robust REST APIs.

        TECHNICAL SKILLS:
        Languages: Python, JavaScript, TypeScript, SQL, HTML5, CSS3
        Frameworks: Django, Django REST Framework, React, Tailwind CSS, Express
        Databases: PostgreSQL, Redis, SQLite
        DevOps & Tools: Docker, Git, GitHub Actions, Linux, Postman
        Concepts: RESTful APIs, JWT Authentication, Microservices, Unit Testing

        WORK EXPERIENCE:
        Software Engineer | Nexus Digital (2022 - Present)
        - Engineered RESTful APIs using Python and Django, reducing query latency by 35%.
        - Developed reactive front-end modules in React with state management and Tailwind CSS.
        - Managed PostgreSQL schemas and wrote optimized database migrations.
        - Containerized development workflows using Docker Compose.
        """

        resume1, created = Resume.objects.get_or_create(
            user=seeker1,
            file_name='Alex_Rivera_Resume.pdf',
            defaults={
                'parsed_text': alex_resume_text,
                'extracted_skills': ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'REST APIs', 'JWT', 'Redis', 'Git'],
                'extracted_experience_years': 4,
                'extracted_email': 'alex.dev@gmail.com',
                'extracted_phone': '(555) 019-2831',
                'is_primary': True
            }
        )

        # 7. Create Application with calculated Match Score
        if not Application.objects.filter(job=job1, applicant=seeker1).exists():
            match_res = calculate_match(
                resume_text=alex_resume_text,
                resume_skills=resume1.extracted_skills,
                job_description=job1.description,
                required_skills=job1.required_skills,
                min_experience=job1.min_experience
            )

            Application.objects.create(
                job=job1,
                applicant=seeker1,
                resume=resume1,
                cover_letter="I am very excited to apply for this Senior Full Stack role. My experience in Django and React matches your tech stack perfectly.",
                status='REVIEWING',
                match_score=match_res['overall_score'],
                skill_match_score=match_res['skill_score'],
                semantic_score=match_res['semantic_score'],
                experience_score=match_res['experience_score'],
                matched_skills=match_res['matched_skills'],
                missing_skills=match_res['missing_skills'],
                ai_recommendation=match_res['recommendation']
            )
            self.stdout.write(f"Created Application with match score: {match_res['overall_score']}%")

        self.stdout.write(self.style.SUCCESS("Database seeding completed successfully!"))
