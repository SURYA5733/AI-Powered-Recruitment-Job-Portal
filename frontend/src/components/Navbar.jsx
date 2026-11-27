import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-100 text-lg">
            AI
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-slate-900 leading-none">TalentAI</span>
            <span className="text-[10px] font-medium text-indigo-600 uppercase tracking-wider">Recruitment & Job Portal</span>
          </div>
        </Link>

        {/* Navigation Links based on role */}
        <nav className="hidden md:flex items-center space-x-1 font-medium text-sm text-slate-600">
          {/* Recruiter Navigation */}
          {role === 'RECRUITER' && (
            <>
              <Link
                to="/recruiter/dashboard"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/recruiter/dashboard') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Dashboard
              </Link>
              <Link
                to="/recruiter/candidates"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/recruiter/candidates') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Candidate ATS
              </Link>
              <Link
                to="/recruiter/post-job"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/recruiter/post-job') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Post Job
              </Link>
              <Link
                to="/jobs"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/jobs') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Browse Vacancies
              </Link>
            </>
          )}

          {/* Admin Navigation */}
          {role === 'ADMIN' && (
            <>
              <Link
                to="/admin/dashboard"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/admin/dashboard') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Analytics Dashboard
              </Link>
              <Link
                to="/recruiter/candidates"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/recruiter/candidates') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Candidate ATS
              </Link>
              <Link
                to="/jobs"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/jobs') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Browse Vacancies
              </Link>
              <a
                href="http://127.0.0.1:8000/admin/"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                Django Admin ↗
              </a>
            </>
          )}

          {/* Job Seeker Navigation */}
          {role === 'JOB_SEEKER' && (
            <>
              <Link
                to="/jobs"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/jobs') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Explore Jobs
              </Link>
              <Link
                to="/seeker/resume"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/seeker/resume') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                AI Resume Analysis
              </Link>
              <Link
                to="/seeker/applications"
                className={`px-3 py-2 rounded-lg transition-colors ${
                  isActive('/seeker/applications') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                My Applications
              </Link>
            </>
          )}

          {/* Public / Unauthenticated Navigation */}
          {!user && (
            <Link
              to="/jobs"
              className={`px-3 py-2 rounded-lg transition-colors ${
                isActive('/jobs') ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Explore Jobs
            </Link>
          )}
        </nav>

        {/* User Account Actions */}
        <div className="flex items-center space-x-3">
          {user ? (
            <div className="flex items-center space-x-3">
              <div className="flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-900 leading-none">{user.username}</span>
                <span className="text-[11px] font-medium text-slate-500 capitalize">
                  {user.role ? user.role.toLowerCase().replace('_', ' ') : 'User'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-indigo-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
