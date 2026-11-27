import math
import re
from collections import Counter
from .skill_extractor import extract_skills_from_text, extract_experience_years

def simple_cosine_similarity(text1, text2):
    """
    Pure Python TF-IDF cosine similarity fallback.
    Computes vector cosine similarity between two texts without requiring external libraries.
    """
    def tokenize(text):
        return [w for w in re.findall(r'\b[a-zA-Z]{2,}\b', text.lower())]

    tokens1 = tokenize(text1)
    tokens2 = tokenize(text2)

    if not tokens1 or not tokens2:
        return 0.0

    count1 = Counter(tokens1)
    count2 = Counter(tokens2)

    all_words = set(count1.keys()).union(set(count2.keys()))

    dot_product = sum(count1[w] * count2[w] for w in all_words)
    mag1 = math.sqrt(sum(c * c for c in count1.values()))
    mag2 = math.sqrt(sum(c * c for c in count2.values()))

    if mag1 == 0 or mag2 == 0:
        return 0.0

    return dot_product / (mag1 * mag2)

def generate_skill_gap_advice(missing_skills, matched_skills, current_score, min_exp, candidate_exp):
    """
    Generates intelligent AI career advice & skill gap analysis.
    Suggests high-impact skills to acquire and estimated score boost.
    """
    advice = []
    potential_boost = 0.0

    if missing_skills:
        top_missing = missing_skills[:4]
        potential_boost = min(30.0, len(top_missing) * 7.5)
        advice.append(f"Adding hands-on project work or certifications in {', '.join(top_missing)} could boost your match by up to +{int(potential_boost)}%.")
    else:
        advice.append("Outstanding technical skill coverage! Your profile matches all required core competencies.")

    if min_exp > candidate_exp:
        diff = min_exp - candidate_exp
        advice.append(f"The role requests {min_exp} years experience; highlight leadership, production deployments, and relevant side projects to compensate for the {diff}-year difference.")
    elif candidate_exp >= min_exp and candidate_exp > 0:
        advice.append(f"Your experience ({candidate_exp} years) meets or exceeds the minimum requirement of {min_exp} years.")

    return {
        "advice_points": advice,
        "potential_score_boost": potential_boost,
        "projected_score": min(100.0, round(current_score + potential_boost, 1))
    }

def calculate_match(resume_text, resume_skills, job_description, required_skills, min_experience=0):
    """
    Calculates comprehensive candidate-job match:
    - Skill Match Percentage (45% weight)
    - Semantic Text Similarity (40% weight)
    - Experience Alignment (15% weight)
    - AI Skill Gap Analysis & Advice
    """
    # 1. Skill Matching
    job_skills_set = set([s.strip().lower() for s in required_skills if s.strip()])
    resume_skills_set = set([s.strip().lower() for s in resume_skills if s.strip()])

    matched_skills = []
    missing_skills = []

    for js in job_skills_set:
        matched = any(js == rs or js in rs or rs in js for rs in resume_skills_set)
        if matched:
            matched_skills.append(js.title())
        else:
            missing_skills.append(js.title())

    if job_skills_set:
        skill_score = (len(matched_skills) / len(job_skills_set)) * 100.0
    else:
        skill_score = 100.0

    # 2. Semantic Similarity
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity
        vectorizer = TfidfVectorizer(stop_words='english')
        tfidf = vectorizer.fit_transform([resume_text, job_description])
        sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        semantic_score = float(sim) * 100.0
    except Exception:
        sim = simple_cosine_similarity(resume_text, job_description)
        semantic_score = float(sim) * 100.0

    # 3. Experience Match
    resume_exp = extract_experience_years(resume_text)
    if min_experience <= 0:
        exp_score = 100.0
    elif resume_exp >= min_experience:
        exp_score = 100.0
    else:
        exp_score = max(30.0, (resume_exp / min_experience) * 100.0)

    # 4. Overall Weighted Score
    overall_score = (skill_score * 0.45) + (semantic_score * 0.40) + (exp_score * 0.15)
    overall_score = round(min(100.0, max(0.0, overall_score)), 1)

    # 5. Skill Gap Analysis
    gap_advice = generate_skill_gap_advice(missing_skills, matched_skills, overall_score, min_experience, resume_exp)

    return {
        "overall_score": overall_score,
        "skill_score": round(skill_score, 1),
        "semantic_score": round(semantic_score, 1),
        "experience_score": round(exp_score, 1),
        "extracted_experience_years": resume_exp,
        "matched_skills": sorted(matched_skills),
        "missing_skills": sorted(missing_skills),
        "recommendation": (
            "Highly Recommended" if overall_score >= 75
            else "Potential Match" if overall_score >= 50
            else "Low Match"
        ),
        "skill_gap_advice": gap_advice
    }
