import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';
import MatchBadge from '../../components/MatchBadge';
import { useAuth } from '../../context/AuthContext';

export default function CandidateReview() {
  const { user } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialJobId = searchParams.get('job_id') || '';

  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(initialJobId);
  const [statusFilter, setStatusFilter] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [loading, setLoading] = useState(true);

  // Resume inspection & evaluation modal state
  const [viewingCandidate, setViewingCandidate] = useState(null);
  const [editNotes, setEditNotes] = useState('');
  const [editRating, setEditRating] = useState(0);
  const [savingReview, setSavingReview] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs/my-jobs/');
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedJob) params.job_id = selectedJob;
      if (statusFilter) params.status = statusFilter;
      if (minScore > 0) params.min_score = minScore;

      const res = await api.get('/applications/recruiter-candidates/', { params });
      setCandidates(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    fetchCandidates();
  }, [selectedJob, statusFilter, minScore]);

  // If query parameter changes (e.g. user clicked "View Applicants (1)" on another job)
  useEffect(() => {
    const currentParamJobId = new URLSearchParams(location.search).get('job_id') || '';
    if (currentParamJobId !== selectedJob) {
      setSelectedJob(currentParamJobId);
    }
  }, [location.search]);

  const handleOpenEvaluation = (cand) => {
    setViewingCandidate(cand);
    setEditNotes(cand.recruiter_notes || '');
    setEditRating(cand.recruiter_rating || 0);
  };

  const handleSaveEvaluation = async () => {
    if (!viewingCandidate) return;
    setSavingReview(true);
    try {
      const res = await api.patch(`/applications/${viewingCandidate.id}/review/`, {
        recruiter_notes: editNotes,
        recruiter_rating: editRating,
      });
      setViewingCandidate(res.data);
      setCandidates(candidates.map((c) => (c.id === viewingCandidate.id ? res.data : c)));
      alert('Candidate evaluation notes and rating saved!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save evaluation.');
    } finally {
      setSavingReview(false);
    }
  };

  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      const res = await api.patch(`/applications/${applicationId}/status/`, { status: newStatus });
      fetchCandidates();
      if (viewingCandidate && viewingCandidate.id === applicationId) {
        setViewingCandidate(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update candidate status.');
    }
  };

  const handleExportCSV = () => {
    const token = localStorage.getItem('access_token');
    const url = `http://localhost:8000/api/applications/export-csv/${selectedJob ? `?job_id=${selectedJob}` : ''}`;
    fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = `candidates_export_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => alert('Failed to export CSV.'));
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAdmin ? 'Platform Candidate ATS & Evaluation' : 'Candidate ATS & AI Ranking'}
            </h1>
            {isAdmin && (
              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold text-xs">
                Admin Platform View
              </span>
            )}
          </div>
          <p className="text-slate-500 mt-1">
            {isAdmin
              ? 'Global platform view: review candidate applicants across all vacancies and employers, sorted by AI match score.'
              : 'Review applicant profiles automatically ranked by AI resume-to-job matching score.'}
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-colors"
        >
          <span>📥</span> Export Shortlist to CSV
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            {isAdmin ? 'Filter by Any Platform Job' : 'Filter by Job Posting'}
          </label>
          <select
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">{isAdmin ? 'All Platform Jobs' : 'All Job Postings'}</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.company_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="APPLIED">Applied</option>
            <option value="REVIEWING">Under Review</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="REJECTED">Rejected</option>
            <option value="HIRED">Hired</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-slate-600">Min Match Score</label>
            <span className="text-xs font-extrabold text-indigo-600">{minScore}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            className="w-full accent-indigo-600 cursor-pointer"
          />
        </div>

        <div className="flex items-end justify-end">
          <button
            onClick={() => {
              setSelectedJob('');
              setStatusFilter('');
              setMinScore(0);
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Candidate Cards Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading candidate applications...</div>
      ) : candidates.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500">
          No candidates found matching the criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {candidates.map((cand) => (
            <div key={cand.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-indigo-100 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    {cand.applicant_details?.first_name} {cand.applicant_details?.last_name || cand.applicant_details?.username}
                  </h3>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-700">
                    {cand.status}
                  </span>
                  {cand.recruiter_rating > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold">
                      {'★'.repeat(cand.recruiter_rating)} ({cand.recruiter_rating}/5)
                    </span>
                  )}
                </div>

                <p className="text-xs text-indigo-600 font-medium mt-0.5">
                  Applied for: <span className="font-semibold">{cand.job_details?.title}</span> at <span className="text-slate-700 font-semibold">{cand.job_details?.company_name}</span>
                </p>

                <p className="text-xs text-slate-500 mt-2">
                  📧 {cand.applicant_details?.email} • 📞 {cand.applicant_details?.phone || 'No phone provided'}
                </p>

                {cand.recruiter_notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-2.5 mt-2 italic">
                    Note: "{cand.recruiter_notes}"
                  </p>
                )}

                {/* Extracted Matched Skills */}
                <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">Matched Skills:</span>
                  {cand.matched_skills && cand.matched_skills.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md text-[11px] font-semibold">
                      ✓ {s}
                    </span>
                  ))}
                  {cand.missing_skills && cand.missing_skills.length > 0 && (
                    <span className="text-[11px] text-slate-400 ml-1">
                      ({cand.missing_skills.length} missing: {cand.missing_skills.slice(0, 3).join(', ')}...)
                    </span>
                  )}
                </div>
              </div>

              {/* Match Score & Action Center */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                <MatchBadge score={cand.match_score} recommendation={cand.ai_recommendation} />

                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => handleOpenEvaluation(cand)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Evaluate & Notes
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(cand.id, 'SHORTLISTED')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                  >
                    Shortlist
                  </button>

                  <button
                    onClick={() => handleUpdateStatus(cand.id, 'REJECTED')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate Evaluation & Notes Modal */}
      {viewingCandidate && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-start pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase">
                  {isAdmin ? 'Admin / Recruiter Candidate Evaluation' : 'Recruiter Candidate Evaluation'}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {viewingCandidate.applicant_details?.first_name} {viewingCandidate.applicant_details?.last_name}
                </h3>
                <p className="text-xs text-slate-500">
                  Applicant for {viewingCandidate.job_details?.title} at {viewingCandidate.job_details?.company_name}
                </p>
              </div>
              <button
                onClick={() => setViewingCandidate(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-5 flex-1 pr-1">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">AI Match Rating</span>
                  <p className="text-sm font-bold text-slate-800">{viewingCandidate.ai_recommendation}</p>
                </div>
                <MatchBadge score={viewingCandidate.match_score} />
              </div>

              {/* Private Recruiter / Admin Rating & Notes */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Internal Assessment & Interview Notes
                </h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Star Rating (1 - 5)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setEditRating(star)}
                        className={`text-2xl transition-transform hover:scale-110 ${
                          star <= editRating ? 'text-amber-400' : 'text-slate-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    {editRating > 0 && (
                      <button
                        onClick={() => setEditRating(0)}
                        className="text-[11px] text-slate-400 hover:text-slate-600 ml-2"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Interview / Screening Notes</label>
                  <textarea
                    rows="3"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Enter private impressions, interview feedback, compensation expectations..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleSaveEvaluation}
                    disabled={savingReview}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50"
                  >
                    {savingReview ? 'Saving...' : 'Save Assessment'}
                  </button>
                </div>
              </div>

              {viewingCandidate.cover_letter && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Candidate Cover Letter</h4>
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 whitespace-pre-line">
                    {viewingCandidate.cover_letter}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                  <h4 className="text-xs font-bold text-emerald-800 mb-2">Matched Skills ({viewingCandidate.matched_skills?.length || 0})</h4>
                  <div className="flex flex-wrap gap-1">
                    {viewingCandidate.matched_skills?.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-xs font-medium">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100">
                  <h4 className="text-xs font-bold text-rose-800 mb-2">Missing Skills ({viewingCandidate.missing_skills?.length || 0})</h4>
                  <div className="flex flex-wrap gap-1">
                    {viewingCandidate.missing_skills?.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded text-xs font-medium">
                        ✕ {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {viewingCandidate.resume_file_url && (
                <div className="pt-2">
                  <a
                    href={viewingCandidate.resume_file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>📄</span> Download / View Original Candidate PDF
                  </a>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Current Status: {viewingCandidate.status}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdateStatus(viewingCandidate.id, 'SHORTLISTED')}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  Shortlist
                </button>
                <button
                  onClick={() => handleUpdateStatus(viewingCandidate.id, 'REJECTED')}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                >
                  Reject
                </button>
                <button
                  onClick={() => setViewingCandidate(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
