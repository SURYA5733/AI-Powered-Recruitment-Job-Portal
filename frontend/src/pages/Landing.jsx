import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleQuickDemo = async (demoUser, demoPass, targetRole) => {
    const res = await login(demoUser, demoPass);
    if (res.success) {
      if (targetRole === 'JOB_SEEKER') navigate('/jobs');
      else if (targetRole === 'RECRUITER') navigate('/recruiter/dashboard');
      else navigate('/admin/dashboard');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-6">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
              Next-Gen Recruitment ATS with Explainable AI Matching
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
              Bridge the Gap Between <span className="text-indigo-600">Top Talent</span> and Great Companies.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed">
              Upload your PDF resume to receive instant NLP skill extraction, predictive match scoring against active vacancies, and personalized career roadmaps.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5"
              >
                Get Started Free
              </Link>
              <Link
                to="/jobs"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-200 shadow-sm transition-all"
              >
                Browse Open Roles →
              </Link>
            </div>

            {/* Quick Demo Access Bar */}
            <div className="mt-12 p-4 bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm max-w-xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                ⚡ Test Live Portals Instantly (No signup needed)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleQuickDemo('alex_dev', 'seeker123', 'JOB_SEEKER')}
                  className="py-2 px-3 text-xs font-bold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors"
                >
                  🚀 Job Seeker Demo
                </button>
                <button
                  onClick={() => handleQuickDemo('sarah_recruiter', 'recruiter123', 'RECRUITER')}
                  className="py-2 px-3 text-xs font-bold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                >
                  💼 Recruiter ATS Demo
                </button>
                <button
                  onClick={() => handleQuickDemo('admin', 'admin123', 'ADMIN')}
                  className="py-2 px-3 text-xs font-bold rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 transition-colors"
                >
                  📊 Admin Analytics Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Engineered for Transparency & Precision</h2>
            <p className="text-slate-500 mt-2 text-sm">
              Our AI doesn't hide behind a black box. See exactly why a candidate matches and what skills bridge the gap.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-indigo-100">
                📄
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Automated PDF Parsing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload resumes in standard PDF format. Our NLP text processor automatically isolates contact info, calculates verified experience, and extracts technical competencies.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-emerald-100">
                🎯
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Hybrid Matching Algorithm</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Combines hard skill intersection (45%), semantic TF-IDF cosine similarity (40%), and seniority alignment (15%) for objective candidate suitability ratings.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all">
              <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black text-xl mb-6 shadow-md shadow-purple-100">
                💡
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Actionable Skill Gap Insights</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Provides candidates with realistic career recommendations on missing technologies to study to boost their match score up to +30%.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Walkthrough */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Simple Workflow</span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">How TalentAI Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Seeker side */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold">For Job Seekers</span>
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Upload PDF Resume</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Let our NLP engine detect your languages, frameworks, and career history.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Discover Recommended Roles</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Browse personalized opportunities ranked by AI compatibility.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Test Fit & Apply</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Preview your match breakdown before applying and track application status live.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recruiter side */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold">For Recruiters & Hiring Teams</span>
            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">1</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Publish Role Specifications</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Define core technical requirements, min experience, and job descriptions.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">2</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Automated Candidate Ranking</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Review applicants ranked descending by semantic fit and skill overlap.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">3</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Shortlist, Rate & Export</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Record internal interview notes, star ratings, and export clean CSV reports.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
