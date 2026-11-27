import re

# Comprehensive taxonomy of industry skills across multiple domains
SKILL_TAXONOMY = {
    # Programming Languages
    "python", "javascript", "typescript", "java", "c++", "c#", "c", "ruby", "golang", "go",
    "rust", "php", "swift", "kotlin", "scala", "r", "dart", "shell", "bash", "powershell", "sql",

    # Web & Frontend Frameworks
    "react", "react.js", "reactjs", "next.js", "nextjs", "vue", "vue.js", "vuejs", "angular",
    "angularjs", "svelte", "html", "html5", "css", "css3", "sass", "scss", "tailwind",
    "tailwind css", "bootstrap", "material-ui", "redux", "zustand", "graphql", "rest api", "webhooks",

    # Backend & Frameworks
    "django", "django rest framework", "drf", "flask", "fastapi", "express", "express.js", "node.js",
    "nodejs", "spring", "spring boot", "ruby on rails", "rails", "asp.net", "laravel", "celery",
    "gunicorn", "uvicorn",

    # Databases & Storage
    "postgresql", "postgres", "mysql", "mongodb", "sqlite", "redis", "elasticsearch", "cassandra",
    "dynamodb", "mariadb", "firebase", "supabase", "oracle", "neo4j", "prisma",

    # Cloud & DevOps
    "docker", "kubernetes", "k8s", "aws", "amazon web services", "azure", "gcp", "google cloud",
    "ci/cd", "github actions", "gitlab ci", "jenkins", "terraform", "ansible", "nginx", "linux",
    "helm", "prometheus", "grafana",

    # AI, ML & Data Science
    "machine learning", "deep learning", "nlp", "natural language processing", "computer vision",
    "tensorflow", "pytorch", "keras", "scikit-learn", "sklearn", "spacy", "nltk", "huggingface",
    "transformers", "pandas", "numpy", "matplotlib", "seaborn", "llm", "langchain", "openai",
    "opencv", "data analysis", "data science",

    # Architecture & Practices
    "microservices", "system design", "distributed systems", "agile", "scrum", "git", "github",
    "gitlab", "bitbucket", "unit testing", "tdd", "jwt", "oauth", "api design"
}

# Aliases and canonical mapping
SKILL_CANONICAL_MAP = {
    "reactjs": "React",
    "react.js": "React",
    "react": "React",
    "nodejs": "Node.js",
    "node.js": "Node.js",
    "nextjs": "Next.js",
    "next.js": "Next.js",
    "vuejs": "Vue.js",
    "vue.js": "Vue.js",
    "drf": "Django REST Framework",
    "django rest framework": "Django REST Framework",
    "django": "Django",
    "postgres": "PostgreSQL",
    "postgresql": "PostgreSQL",
    "k8s": "Kubernetes",
    "kubernetes": "Kubernetes",
    "aws": "AWS",
    "amazon web services": "AWS",
    "gcp": "Google Cloud",
    "google cloud": "Google Cloud",
    "natural language processing": "NLP",
    "nlp": "NLP",
    "scikit-learn": "Scikit-Learn",
    "sklearn": "Scikit-Learn",
    "rest api": "REST APIs",
    "jwt": "JWT",
}

def extract_contact_info(text):
    """Extract email and phone number from text."""
    email_pattern = r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+'
    phone_pattern = r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'

    emails = re.findall(email_pattern, text)
    phones = re.findall(phone_pattern, text)

    return {
        "email": emails[0] if emails else None,
        "phone": phones[0] if phones else None
    }

def extract_experience_years(text):
    """Detects reported years of work experience."""
    exp_patterns = [
        r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:relevant\s*)?(?:work\s*)?experience',
        r'experience\s*(?:of|:)?\s*(\d+)\+?\s*(?:years?|yrs?)'
    ]
    max_exp = 0
    for pattern in exp_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for m in matches:
            try:
                val = int(m)
                if 0 < val <= 40 and val > max_exp:
                    max_exp = val
            except ValueError:
                pass
    return max_exp

def extract_skills_from_text(text):
    """
    Extracts normalized technical and domain skills from resume text
    using boundary-aware keyword matching and taxonomy canonicalization.
    """
    found_skills = set()
    cleaned = f" {text.lower()} "
    # Replace common punctuation with spaces for word boundary isolation
    cleaned = re.sub(r'[,/\\|•·\-()]', ' ', cleaned)

    for skill in SKILL_TAXONOMY:
        # Use boundary matching for words; allow special chars like c++, c#
        pattern = r'(?<![a-zA-Z0-9])' + re.escape(skill) + r'(?![a-zA-Z0-9])'
        if re.search(pattern, cleaned):
            canonical = SKILL_CANONICAL_MAP.get(skill, skill.title())
            found_skills.add(canonical)

    return sorted(list(found_skills))
