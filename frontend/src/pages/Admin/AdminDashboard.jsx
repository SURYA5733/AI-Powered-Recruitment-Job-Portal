import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/analytics/admin/');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin & Platform Analytics</h1>
          <p className="text-slate-500 mt-1">Platform-wide overview of user adoption, job demand, and AI matching metrics.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/recruiter/candidates"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <span>👥</span> Candidate ATS
          </Link>
          <a
            href="http://127.0.0.1:8000/admin/"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition-colors flex items-center gap-1.5"
          >
            <span>⚙️</span> Django Admin ↗
          </a>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading platform metrics...</div>
      ) : (
        <div className="space-y-8">
          {/* Key Metric Counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Platform Users</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{data?.overview?.total_users || 0}</h3>
              <p className="text-xs text-slate-500 mt-1">
                {data?.overview?.total_seekers} Seekers • {data?.overview?.total_recruiters} Recruiters
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Vacancies</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{data?.overview?.total_jobs || 0}</h3>
              <p className="text-xs text-emerald-600 font-semibold mt-1">
                {data?.overview?.active_jobs} Active Postings
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Applications</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{data?.overview?.total_applications || 0}</h3>
              <p className="text-xs text-indigo-600 font-semibold mt-1">Processed through ATS</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase">Avg Platform Match Score</span>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{data?.overview?.average_match_score || 0}%</h3>
              <p className="text-xs text-purple-600 font-semibold mt-1">NLP resume alignment</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top In-Demand Skills */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Top In-Demand Skills (Across Job Openings)</h3>
              {data?.top_in_demand_skills?.length === 0 ? (
                <p className="text-xs text-slate-400">No skill data available yet.</p>
              ) : (
                <div className="space-y-3">
                  {data?.top_in_demand_skills?.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{item.skill}</span>
                        <span>{item.count} postings</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-indigo-600 h-2 rounded-full"
                          style={{ width: `${Math.min(100, item.count * 20)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Status Breakdown */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Application Funnel Status</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(data?.status_distribution || {}).map(([key, val]) => (
                  <div key={key} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-400 font-bold uppercase">{key}</span>
                    <p className="text-2xl font-black text-slate-800 mt-1">{val}</p>
                  </div>
                ))}
              </div>

              {/* Popular jobs */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Most Applied Positions</h4>
                <div className="space-y-2">
                  {data?.popular_jobs?.map((pj) => (
                    <div key={pj.id} className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-800">{pj.title}</p>
                        <p className="text-slate-400">{pj.company_name}</p>
                      </div>
                      <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 rounded-lg font-bold">
                        {pj.app_count} applicants
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
