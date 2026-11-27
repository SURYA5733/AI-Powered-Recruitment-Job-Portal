@echo off
echo ====================================================
echo Starting TalentAI Backend (Django REST Framework)
echo ====================================================

cd /d "%~dp0backend"

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat
echo Installing dependencies...
pip install -r requirements.txt

echo Running database migrations...
python manage.py makemigrations authentication jobs resumes applications analytics
python manage.py migrate

echo Seeding initial demo data (users, jobs, resumes, applications)...
python manage.py seed_data

echo Starting Django API server at http://127.0.0.1:8000/
python manage.py runserver 127.0.0.1:8000
pause
