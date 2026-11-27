import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function RecruiterDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [anaRes, jobRes] = await Promise.all([
          api.get('/analytics/recruiter/'),
          api.get('/jobs/my-jobs/'),
        ]);
        setAnalytics(anaRes.data);
        setJobs(jobRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Recruiter Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage open vacancies and evaluate AI-ranked talent pools.</p>
        </div>
        <Link
          to="/recruiter/post-job"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-colors"
        >
          + Post New Vacancy
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-400">Loading recruiter dashboard...</div>
      ) : (
        <div className="space-y-8">
          {/* Metrics Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Jobs Posted</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_jobs_posted || 0}</h3>
              <p className="text-xs text-emerald-600 font-semibold mt-1">{analytics?.active_jobs || 0} currently active</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Applicants</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.total_applicants || 0}</h3>
              <p className="text-xs text-indigo-600 font-semibold mt-1">Across all postings</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg AI Match Score</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.average_match_score || 0}%</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">Resume relevance benchmark</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Shortlist Rate</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-2">{analytics?.shortlist_rate || 0}%</h3>
              <p className="text-xs text-purple-600 font-semibold mt-1">High conversion pipeline</p>
            </div>
          </div>

          {/* Jobs List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Your Active Job Postings</h2>
              <span className="text-xs font-semibold text-slate-400">{jobs.length} postings found</span>
            </div>

            {jobs.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                You haven't posted any jobs yet.{' '}
                <Link to="/recruiter/post-job" className="text-indigo-600 font-semibold underline">
                  Post your first vacancy now!
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <div key={job.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 text-base">{job.title}</h3>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                          {job.job_type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {job.company_name} • {job.location} • Min {job.min_experience} yrs exp • Posted on {new Date(job.created_at).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-700 bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                        {job.applications_count} Candidates
                      </span>

                      <Link
                        to={`/recruiter/candidates?job_id=${job.id}`}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors"
                      >
                        Review Candidates →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
