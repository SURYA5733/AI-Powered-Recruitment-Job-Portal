import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function ResumeUpload() {
  const [resumes, setResumes] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resumes/my-resumes/');
      setResumes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (!selected.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF files are supported.');
        setFile(null);
      } else {
        setError('');
        setFile(selected);
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError('');
    setSuccess('');
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/resumes/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Resume successfully uploaded and analyzed by AI!');
      setAnalysisResult(res.data);
      setFile(null);
      fetchResumes();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload resume.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">AI Resume Analysis & Upload</h1>
        <p className="text-slate-500 mt-1">
          Upload your resume in PDF format. Our NLP engine will extract your technical skills, experience, and contact data automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Box */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Upload New Resume</h2>

          {error && <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">{error}</div>}
          {success && <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">{success}</div>}

          <form onSubmit={handleUpload} className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-indigo-500 transition-colors">
              <svg className="w-10 h-10 mx-auto text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <label className="cursor-pointer block">
                <span className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Choose a PDF file</span>
                <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
              </label>
              <p className="text-xs text-slate-400 mt-1">PDF up to 10MB</p>
              {file && (
                <div className="mt-3 p-2 bg-indigo-50 rounded-lg text-xs font-medium text-indigo-700 truncate">
                  📄 {file.name}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!file || uploading}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-40"
            >
              {uploading ? 'Analyzing Resume...' : 'Analyze & Save Resume'}
            </button>
          </form>

          {/* Previous Resumes */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Your Uploaded Resumes</h3>
            {resumes.length === 0 ? (
              <p className="text-xs text-slate-400">No resumes uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {resumes.map((r) => (
                  <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                    <div className="truncate mr-2">
                      <p className="font-semibold text-slate-800 truncate">{r.file_name}</p>
                      <p className="text-slate-400 text-[10px]">{new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                    {r.is_primary && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Live Analysis Results */}
        <div className="lg:col-span-2">
          {analysisResult ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                    Analysis Completed
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-2">{analysisResult.resume.file_name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-indigo-600">{analysisResult.summary.skills_count}</span>
                  <p className="text-xs text-slate-400 font-medium">Extracted Skills</p>
                </div>
              </div>

              {/* Contact & Experience Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Experience Detected</span>
                  <p className="text-lg font-bold text-slate-800 mt-1">
                    {analysisResult.summary.detected_experience > 0 ? `${analysisResult.summary.detected_experience}+ Years` : 'Entry / Unspecified'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Extracted Email</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1 truncate">
                    {analysisResult.summary.contact.email || 'None detected'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Extracted Phone</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1 truncate">
                    {analysisResult.summary.contact.phone || 'None detected'}
                  </p>
                </div>
              </div>

              {/* Skills Cloud */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3">Extracted Skills & Competencies</h4>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.summary.detected_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Parsed Text Preview */}
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Parsed Document Text (Cleaned)</h4>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 max-h-48 overflow-y-auto whitespace-pre-line font-mono">
                  {analysisResult.resume.parsed_text}
                </div>
              </div>
            </div>
          ) : resumes.length > 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                    Current Primary Resume
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mt-2">{resumes[0].file_name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-indigo-600">{resumes[0].extracted_skills.length}</span>
                  <p className="text-xs text-slate-400 font-medium">Extracted Skills</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Experience Detected</span>
                  <p className="text-lg font-bold text-slate-800 mt-1">
                    {resumes[0].extracted_experience_years > 0 ? `${resumes[0].extracted_experience_years}+ Years` : 'Entry Level'}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Contact Email</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1 truncate">{resumes[0].extracted_email || 'N/A'}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-xs text-slate-400 font-medium">Contact Phone</span>
                  <p className="text-sm font-semibold text-slate-800 mt-1 truncate">{resumes[0].extracted_phone || 'N/A'}</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3">Extracted Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {resumes[0].extracted_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-400">
              <p className="text-base font-medium">No resume uploaded yet.</p>
              <p className="text-xs mt-1">Upload your resume to see real-time NLP skill extraction and match metrics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
