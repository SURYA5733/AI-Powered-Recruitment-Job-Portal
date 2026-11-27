# TalentAI - AI-Powered Recruitment & Job Portal

An end-to-end full-stack recruitment platform connecting job seekers and recruiters, equipped with an **AI/NLP Resume Parsing and Job Matching Engine**.

---

## 🌟 Key Features

1. **Role-Based Authentication & Profiles:**
   - **Job Seeker:** Upload PDF resumes, explore jobs, track application status, and preview AI match scores.
   - **Recruiter:** Post and manage jobs, filter applicants, inspect parsed resumes, and review AI-ranked candidate lists with 1-click status actions (Shortlist/Reject).
   - **Admin:** Platform-wide analytics dashboard tracking user adoption, application funnels, top in-demand skills, and system health.
   - Secure **JWT authentication** with role-based access control (RBAC).

2. **Automated AI Resume Analysis:**
   - PDF text extraction with multi-format fallback.
   - Automated entity and technical skill extraction across languages, frameworks, cloud, DevOps, and databases.
   - Contact detail extraction (email, phone number) and experience years detection.

3. **Hybrid AI Resume-Job Matching:**
   - Computes weighted score based on:
     - **Skill Match Score (45%):** Exact and canonical skill intersection.
     - **Semantic Fit Score (40%):** TF-IDF vectorization and cosine similarity between resume text and job description.
     - **Experience Alignment (15%):** Minimum required experience vs. detected experience.
   - Categorizes recommendations into *Highly Recommended* (≥75%), *Potential Match* (50–74%), and *Low Match* (<50%).

4. **Interactive Dashboards:**
   - **Job Search & Live Fit Calculator:** Test fit against any vacancy before applying.
   - **Candidate Filtering & Ranking:** Filter applicants by vacancy, status, or minimum AI match percentage slider.
   - **Admin Analytics:** Visual breakdown of top skills requested by employers and candidate progression pipelines.

---

## 🛠️ Tech Stack

- **Backend:** Python 3, Django, Django REST Framework, SimpleJWT, CORS Headers
- **AI / NLP Engine:** `pypdf`, `scikit-learn` (TF-IDF & Cosine Similarity), Custom Skill Ontology & Pattern Matching
- **Frontend:** React 18, Vite, React Router 6, Tailwind CSS, Axios
- **Database:** MySQL 8.0 (`mysqlclient` / `PyMySQL` driver with automatic SQLite fallback for rapid local setup)
- **Containerization:** Docker & Docker Compose

---

## 🚀 Quick Start Guide

### Option 1: One-Click Startup (Windows)

1. **Start the Backend:**
   Double click `start_backend.bat` or run:
   ```cmd
   start_backend.bat
   ```
   *This automatically sets up a virtual environment, installs dependencies, migrates the database, seeds demo accounts, and launches the server at `http://127.0.0.1:8000/`.*

2. **Start the Frontend:**
   Double click `start_frontend.bat` or run:
   ```cmd
   start_frontend.bat
   ```
   *This installs node dependencies and starts the Vite client at `http://localhost:3000/`.*

---

### Option 2: Docker Compose (MySQL 8.0 + Backend + Frontend)

```bash
docker-compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- MySQL: `localhost:3306` (`recruitment_db`, user: `recruitment_user`, password: `recruitment_password`)

---

### Option 3: Manual Step-by-Step Setup

#### Backend Setup
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python manage.py makemigrations authentication jobs resumes applications analytics
python manage.py migrate
python manage.py seed_data
python manage.py runserver 127.0.0.1:8000
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Pre-Seeded Demo Credentials

The `seed_data` command creates sample accounts so you can test all roles immediately:

| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Job Seeker** | `alex_dev` | `seeker123` | Has pre-uploaded resume & applied to Senior Full Stack role |
| **Recruiter** | `sarah_recruiter` | `recruiter123` | Has 2 active vacancies posted & applicants to review |
| **Admin** | `admin` | `admin123` | Full access to Admin Analytics & system stats |

*(Alternatively, use the **Quick Demo Login** buttons on the Login screen).*

---

## 📡 API Endpoints Overview

### Authentication (`/api/auth/`)
- `POST /register/` - Register as Seeker or Recruiter
- `POST /login/` - JWT token pair generation
- `POST /token/refresh/` - Refresh JWT access token
- `GET/PUT /profile/` - View/update user & role profile

### Jobs (`/api/jobs/`)
- `GET /` - Search jobs with filters (`search`, `location`, `job_type`, `skill`)
- `POST /` - Post a new vacancy (Recruiter only)
- `GET /my-jobs/` - Recruiter's posted jobs with application counts
- `GET /:id/` - Job detail view

### Resumes & AI Analysis (`/api/resumes/`)
- `POST /upload/` - Upload PDF resume, parse text, extract skills, and store entities
- `GET /my-resumes/` - List user's uploaded resumes

### Applications & Matching (`/api/applications/`)
- `POST /apply/` - Apply to job with automated AI match calculation
- `POST /preview-match/` - Calculate match preview before applying
- `GET /my-applications/` - Job seeker application tracking
- `GET /recruiter-candidates/` - Candidates ranked by match %, filterable by job & status
- `PATCH /:id/status/` - Update application status (Shortlisted, Rejected, etc.)

### Analytics (`/api/analytics/`)
- `GET /admin/` - Platform user counts, status funnels, top in-demand skills
- `GET /recruiter/` - Recruiter specific metrics, candidate quality distribution
