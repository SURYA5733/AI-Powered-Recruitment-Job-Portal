import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import MatchBadge from '../../components/MatchBadge';
import { useAuth } from '../../context/AuthContext';

export default function JobSearch() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'recommended', 'saved'
  const [jobs, setJobs] = useState([]);
  const [recommendedData, setRecommendedData] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('');

  // Detailed inspect modal state (for all roles)
  const [detailModalJob, setDetailModalJob] = useState(null);

  // Match preview modal state (Job Seeker only)
  const [selectedJobForMatch, setSelectedJobForMatch] = useState(null);
  const [matchAnalysis, setMatchAnalysis] = useState(null);
  const [calculatingMatch, setCalculatingMatch] = useState(false);

  // Apply modal state (Job Seeker only)
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState({ text: '', type: '' });

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAllJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (jobType) params.job_type = jobType;

      const res = await api.get('/jobs/', { params });
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommended = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/recommended/');
      setRecommendedData(res.data.recommended_jobs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/saved/');
      setSavedJobs(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'all') fetchAllJobs();
    else if (activeTab === 'recommended') fetchRecommended();
    else if (activeTab === 'saved') fetchSaved();
  }, [activeTab, jobType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (activeTab === 'all') fetchAllJobs();
  };

  const handleToggleSave = async (jobId) => {
    if (!user) {
      showToast('Please sign in as a job seeker to bookmark jobs.', 'error');
      return;
    }
    try {
      const res = await api.post(`/jobs/${jobId}/save/`);
      showToast(res.data.message, 'success');
      if (activeTab === 'all') {
        setJobs(jobs.map((j) => (j.id === jobId ? { ...j, is_saved: res.data.saved } : j)));
      } else if (activeTab === 'saved') {
        fetchSaved();
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update bookmark.', 'error');
    }
  };

  const handleCalculateMatch = async (job) => {
    if (!user) {
      showToast('Please sign in to test AI match preview.', 'error');
      return;
    }
    setSelectedJobForMatch(job);
    setCalculatingMatch(true);
    setMatchAnalysis(null);
    try {
      const res = await api.post('/applications/preview-match/', { job_id: job.id });
      setMatchAnalysis(res.data.analysis);
    } catch (err) {
      setMatchAnalysis({ error: err.response?.data?.error || 'Please upload a resume first to preview your match score.' });
    } finally {
      setCalculatingMatch(false);
    }
  };

  const handleApply = async () => {
    if (!applyModalJob) return;
    setApplying(true);
    setApplyMessage({ text: '', type: '' });

    try {
      const res = await api.post('/applications/apply/', {
        job: applyModalJob.id,
        cover_letter: coverLetter,
      });
      setApplyMessage({ text: `Application submitted! AI Match Score: ${res.data.application.match_score}%`, type: 'success' });
      showToast('Application successfully submitted!', 'success');
      setTimeout(() => {
        setApplyModalJob(null);
        setCoverLetter('');
        setApplyMessage({ text: '', type: '' });
      }, 2500);
    } catch (err) {
      setApplyMessage({ text: err.response?.data?.error || 'Failed to submit application.', type: 'error' });
    } finally {
      setApplying(false);
    }
  };

  const renderJobCard = (job, matchInfo = null) => {
    const isOwner = user?.role === 'RECRUITER' && (job.recruiter === user?.id || job.recruiter_email === user?.email);
    const isAdmin = user?.role === 'ADMIN';
    const isRecruiter = user?.role === 'RECRUITER';

    return (
      <div key={job.id} className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-lg hover:border-indigo-100 transition-all relative">
        {/* Bookmark button for Job Seekers */}
        {user?.role === 'JOB_SEEKER' && (
          <button
            onClick={() => handleToggleSave(job.id)}
            title={job.is_saved ? 'Remove Bookmark' : 'Save Job'}
            className={`absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              job.is_saved ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600'
            }`}
          >
            {job.is_saved ? '♥' : '♡'}
          </button>
        )}

        {/* Ownership badge for Recruiters */}
        {isOwner && (
          <span className="absolute top-5 right-5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold rounded-full">
            Your Vacancy
          </span>
        )}

        <div>
          <div className="flex items-start justify-between gap-2 mb-2 pr-12">
            <h3 className="font-bold text-lg text-slate-900 leading-snug">{job.title}</h3>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs px-2.5 py-0.5 bg-slate-100 text-slate-600 font-semibold rounded-full">
              {job.job_type.replace('_', ' ')}
            </span>
            <span className="text-xs text-indigo-600 font-medium">
              {job.company_name} • {job.location}
            </span>
          </div>

          {matchInfo && (
            <div className="mb-3">
              <MatchBadge score={matchInfo.match_score} recommendation={matchInfo.recommendation} size="sm" />
            </div>
          )}

          <p className="text-slate-600 text-xs line-clamp-3 mb-4 leading-relaxed">{job.description}</p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {job.required_skills && job.required_skills.slice(0, 5).map((skill, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-medium">
                {skill}
              </span>
            ))}
            {job.required_skills && job.required_skills.length > 5 && (
              <span className="px-2 py-0.5 bg-slate-50 text-slate-400 rounded-md text-[11px]">
                +{job.required_skills.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons: ROLE SPECIFIC */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
          {/* Recruiter / Admin Controls */}
          {isRecruiter || isAdmin ? (
            <>
              <button
                onClick={() => setDetailModalJob(job)}
                className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Inspect Details
              </button>

              <button
                onClick={() => navigate(`/recruiter/candidates?job_id=${job.id}`)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors flex items-center gap-1.5"
              >
                <span>👥</span> View Applicants ({job.applications_count || 0})
              </button>
            </>
          ) : (
            /* Job Seeker / Public Controls */
            <>
              <button
                onClick={() => handleCalculateMatch(job)}
                className="px-3 py-2 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors flex items-center gap-1"
              >
                <span>✨</span> Preview Match
              </button>

              <button
                onClick={() => {
                  if (!user) {
                    showToast('Please sign in as a job seeker to apply.', 'error');
                    return;
                  }
                  setApplyModalJob(job);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
              >
                Apply Now
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Toast popup */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold transition-all ${
          toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white'
        }`}>
          {toast.msg}
        </div>
      )}

      {/* Header and View Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Explore Opportunities</h1>
          <p className="text-slate-500 mt-1">
            {user?.role === 'RECRUITER'
              ? 'Review platform vacancies, inspect talent pools, and track candidate applicant pipelines.'
              : user?.role === 'ADMIN'
              ? 'Platform-wide vacancy directory and candidate distribution overview.'
              : 'Discover vacancies and evaluate your resume compatibility with explainable AI.'}
          </p>
        </div>

        {/* Quick action buttons for Recruiter and Admin */}
        {user?.role === 'RECRUITER' ? (
          <div className="flex items-center gap-2">
            <Link
              to="/recruiter/dashboard"
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              📊 Recruiter Dashboard
            </Link>
            <Link
              to="/recruiter/post-job"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              + Post New Vacancy
            </Link>
          </div>
        ) : user?.role === 'ADMIN' ? (
          <div className="flex items-center gap-2">
            <Link
              to="/admin/dashboard"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors"
            >
              📊 Platform Analytics
            </Link>
          </div>
        ) : user?.role === 'JOB_SEEKER' ? (
          <div className="flex bg-slate-200/70 p-1 rounded-2xl gap-1 text-xs font-bold">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Openings
            </button>
            <button
              onClick={() => setActiveTab('recommended')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'recommended' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ✨ AI Recommended
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === 'saved' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🔖 Saved ({savedJobs.length})
            </button>
          </div>
        ) : null}
      </div>

      {/* Filter Bar */}
      {activeTab === 'all' && (
        <form onSubmit={handleSearchSubmit} className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title, skills, or company..."
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Remote, Austin)"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="REMOTE">Remote</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
          <button
            type="submit"
            className="py-2.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            Filter Vacancies
          </button>
        </form>
      )}

      {/* Content Rendering based on tab */}
      {loading ? (
        <div className="text-center py-20 text-slate-400">Loading opportunities...</div>
      ) : activeTab === 'all' ? (
        jobs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-500">
            No jobs found matching your criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => renderJobCard(job))}
          </div>
        )
      ) : activeTab === 'recommended' ? (
        recommendedData.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-500">
            <p className="font-bold">No recommendations available yet.</p>
            <p className="text-xs text-slate-400 mt-1">Make sure you have uploaded an active PDF resume in the AI Resume Analysis tab.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-2xl flex items-center justify-between text-xs text-indigo-900">
              <span>🌟 Roles automatically ranked against your primary uploaded resume:</span>
              <span className="font-bold">{recommendedData.length} matching vacancies found</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedData.map((item) => renderJobCard(item.job, item))}
            </div>
          </div>
        )
      ) : activeTab === 'saved' ? (
        savedJobs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 text-slate-500">
            You haven't bookmarked any jobs yet. Click the heart icon on any job card to save it for later!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedJobs.map((item) => renderJobCard({ ...item.job_details, is_saved: true }))}
          </div>
        )
      ) : null}

      {/* Inspect Vacancy Detail Modal (for Recruiter / Admin / Seeker) */}
      {detailModalJob && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase">Vacancy Details</span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{detailModalJob.title}</h3>
                <p className="text-xs text-slate-500">{detailModalJob.company_name} • {detailModalJob.location}</p>
              </div>
              <button
                onClick={() => setDetailModalJob(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-5 flex-1 pr-1">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Job Type</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalJob.job_type.replace('_', ' ')}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Experience Level</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{detailModalJob.experience_level} ({detailModalJob.min_experience}+ yrs)</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Compensation</span>
                  <p className="text-xs font-bold text-emerald-700 mt-0.5">
                    {detailModalJob.salary_min && detailModalJob.salary_max
                      ? `$${Number(detailModalJob.salary_min).toLocaleString()} - $${Number(detailModalJob.salary_max).toLocaleString()}`
                      : 'Competitive'}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailModalJob.required_skills && detailModalJob.required_skills.map((skill, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-semibold">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Detailed Description</h4>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {detailModalJob.description}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {detailModalJob.applications_count || 0} candidate applications received
              </span>
              <div className="flex gap-2">
                {(user?.role === 'RECRUITER' || user?.role === 'ADMIN') && (
                  <button
                    onClick={() => {
                      setDetailModalJob(null);
                      navigate(`/recruiter/candidates?job_id=${detailModalJob.id}`);
                    }}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    View All Candidates →
                  </button>
                )}
                <button
                  onClick={() => setDetailModalJob(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Match Preview Modal with Skill Gap Advice (Job Seeker) */}
      {selectedJobForMatch && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Explainable AI Compatibility</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{selectedJobForMatch.title}</h3>
                <p className="text-xs text-slate-500">{selectedJobForMatch.company_name}</p>
              </div>
              <button
                onClick={() => setSelectedJobForMatch(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-5 flex-1 pr-1">
              {calculatingMatch ? (
                <div className="text-center py-12">
                  <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-3"></div>
                  <p className="text-sm font-semibold text-slate-700">Analyzing semantic similarity and skill overlap...</p>
                </div>
              ) : matchAnalysis?.error ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-800 text-xs font-medium">
                  {matchAnalysis.error}
                </div>
              ) : matchAnalysis ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase">Candidate Compatibility</p>
                      <p className="text-sm font-bold text-slate-800 mt-0.5">{matchAnalysis.recommendation}</p>
                    </div>
                    <MatchBadge score={matchAnalysis.overall_score} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Skill Score</p>
                      <p className="text-base font-extrabold text-slate-800">{matchAnalysis.skill_score}%</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Semantic Fit</p>
                      <p className="text-base font-extrabold text-slate-800">{matchAnalysis.semantic_score}%</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Experience</p>
                      <p className="text-base font-extrabold text-slate-800">{matchAnalysis.experience_score}%</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-700 mb-2">Matched Skills ({matchAnalysis.matched_skills.length})</p>
                    <div className="flex flex-wrap gap-1.5">
                      {matchAnalysis.matched_skills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  {matchAnalysis.missing_skills.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-slate-700 mb-2">Missing Skills ({matchAnalysis.missing_skills.length})</p>
                      <div className="flex flex-wrap gap-1.5">
                        {matchAnalysis.missing_skills.map((s, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100 text-xs font-semibold">
                            ✕ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchAnalysis.skill_gap_advice && (
                    <div className="p-4 bg-gradient-to-tr from-indigo-50/70 to-purple-50/70 border border-indigo-100 rounded-2xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-indigo-900 flex items-center gap-1">
                          💡 AI Career Advice & Skill Gap
                        </span>
                        {matchAnalysis.skill_gap_advice.potential_score_boost > 0 && (
                          <span className="text-[11px] font-extrabold text-indigo-600 bg-white px-2 py-0.5 rounded-full border border-indigo-200">
                            Potential Boost: +{matchAnalysis.skill_gap_advice.potential_score_boost}%
                          </span>
                        )}
                      </div>
                      <div className="space-y-1.5 text-xs text-indigo-950">
                        {matchAnalysis.skill_gap_advice.advice_points.map((pt, i) => (
                          <p key={i} className="leading-relaxed">• {pt}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setSelectedJobForMatch(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal (Job Seeker) */}
      {applyModalJob && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase">Submit Application</span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{applyModalJob.title}</h3>
                <p className="text-xs text-slate-500">{applyModalJob.company_name}</p>
              </div>
              <button
                onClick={() => setApplyModalJob(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4">
              {applyMessage.text && (
                <div className={`p-3 rounded-xl text-xs font-semibold ${applyMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {applyMessage.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Note / Intro (Optional)</label>
                <textarea
                  rows="4"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Explain why your experience matches this opportunity..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <p className="text-[11px] text-slate-400">
                💡 Your primary PDF resume will be attached and analyzed against this job posting automatically.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => setApplyModalJob(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="px-5 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50"
              >
                {applying ? 'Submitting...' : 'Confirm & Apply'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
