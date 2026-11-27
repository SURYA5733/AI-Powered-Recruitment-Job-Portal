import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import JobSearch from './pages/JobSeeker/JobSearch';
import ResumeUpload from './pages/JobSeeker/ResumeUpload';
import MyApplications from './pages/JobSeeker/MyApplications';
import RecruiterDashboard from './pages/Recruiter/RecruiterDashboard';
import PostJob from './pages/Recruiter/PostJob';
import CandidateReview from './pages/Recruiter/CandidateReview';
import AdminDashboard from './pages/Admin/AdminDashboard';
import { useAuth } from './context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                user.role === 'RECRUITER' ? (
                  <Navigate to="/recruiter/dashboard" replace />
                ) : user.role === 'ADMIN' ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : (
                  <Navigate to="/jobs" replace />
                )
              ) : (
                <Landing />
              )
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/jobs" element={<JobSearch />} />

          {/* Job Seeker Protected Routes */}
          <Route
            path="/seeker/resume"
            element={
              <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
                <ResumeUpload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/applications"
            element={
              <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
                <MyApplications />
              </ProtectedRoute>
            }
          />

          {/* Recruiter Protected Routes */}
          <Route
            path="/recruiter/dashboard"
            element={
              <ProtectedRoute allowedRoles={['RECRUITER']}>
                <RecruiterDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/post-job"
            element={
              <ProtectedRoute allowedRoles={['RECRUITER']}>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/candidates"
            element={
              <ProtectedRoute allowedRoles={['RECRUITER', 'ADMIN']}>
                <CandidateReview />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <p>© 2026 TalentAI Recruitment & Job Portal. AI-Powered Resume Matching & ATS.</p>
      </footer>
    </div>
  );
}
