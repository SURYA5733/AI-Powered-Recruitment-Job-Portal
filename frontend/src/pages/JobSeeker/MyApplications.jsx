import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import MatchBadge from '../../components/MatchBadge';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/my-applications/');
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusBadge = (status) => {
    const config = {
      APPLIED: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'Applied' },
      REVIEWING: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Under Review' },
      SHORTLISTED: { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Shortlisted' },
      REJECTED: { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Rejected' },
      HIRED: { bg: 'bg-purple-50 text-purple-700 border-purple-200', label: 'Hired 🎉' },
    };
    const c = config[status] || { bg: 'bg-slate-100 text-slate-600 border-slate-200', label: status };
    return (
      <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${c.bg}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Application Tracking</h1>
        <p className="text-slate-500 mt-1">Track status updates and review AI-calculated compatibility across your applications.</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <p className="text-base font-semibold">You haven't applied to any jobs yet.</p>
          <p className="text-xs text-slate-400 mt-1">Head over to the Explore Jobs tab to find positions matching your resume.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-indigo-100 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900">{app.job_details?.title}</h3>
                    {getStatusBadge(app.status)}
                  </div>
                  <p className="text-sm text-indigo-600 font-medium mt-0.5">
                    {app.job_details?.company_name} • <span className="text-slate-500">{app.job_details?.location}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 font-semibold uppercase">AI Match Score</span>
                    <div>
                      <MatchBadge score={app.match_score} recommendation={app.ai_recommendation} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills comparison */}
              <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block mb-1">Matched Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {app.matched_skills && app.matched_skills.length > 0 ? (
                      app.matched_skills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md font-medium">
                          ✓ {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">None</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 font-semibold block mb-1">Missing / Unmatched Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {app.missing_skills && app.missing_skills.length > 0 ? (
                      app.missing_skills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-md font-medium">
                          ✕ {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">All required skills matched!</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Applied on: {new Date(app.applied_at).toLocaleDateString()}</span>
                <span>Semantic Fit: {app.semantic_score?.toFixed(0)}% • Skill Fit: {app.skill_match_score?.toFixed(0)}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
