import { API_BASE } from '../lib/api';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const CareerTools = () => {
  const navigate = useNavigate();

  // States
  const [activeTab, setActiveTab] = useState('match'); // 'match', 'cover-letter', 'interview-prep'
  const [jobDescription, setJobDescription] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  // Results
  const [report, setReport] = useState(null);
  const [coverLetter, setCoverLetter] = useState(null);
  const [interviewPrep, setInterviewPrep] = useState(null);

  // Loaders & Errors
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile) {
      alert("Please upload your resume (PDF/DOCX) to begin.");
      return;
    }
    if (!jobDescription.trim()) {
      alert("Please paste a Job Description to begin.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('auth_token');
      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('jobDescription', jobDescription);

      let endpoint = '';
      if (activeTab === 'match') endpoint = `${API_BASE}/api/ai/match-job`;
      else if (activeTab === 'cover-letter') endpoint = `${API_BASE}/api/ai/cover-letter`;
      else if (activeTab === 'interview-prep') endpoint = `${API_BASE}/api/ai/interview-prep`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: formData,
      });

      const result = await res.json();

      if (res.ok && result.success) {
        if (activeTab === 'match' && result.report) setReport(result.report);
        else if (activeTab === 'cover-letter' && result.coverLetter) setCoverLetter(result.coverLetter);
        else if (activeTab === 'interview-prep' && result.prepData) setInterviewPrep(result.prepData);
        else setError("Failed to generate response. Invalid format returned.");
      } else {
        setError(result.message || result.error || "Failed to process request.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the AI service. Verify server connection.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (coverLetter) {
      navigator.clipboard.writeText(coverLetter);
      alert("Cover Letter copied to clipboard!");
    }
  };

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-fuchsia-400 border-fuchsia-500/30 bg-fuchsia-500/10 shadow-[0_0_30px_rgba(217,70,239,0.15)]';
    if (score >= 45) return 'text-amber-400 border-amber-500/30 bg-amber-500/10 shadow-[0_0_30px_rgba(251,191,36,0.15)]';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.15)]';
  };

  return (
    <div className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] font-sans relative overflow-x-hidden pb-24 selection:bg-fuchsia-500/30 transition-colors duration-200">
      {/* Inline styles for custom 3D animations and pop-ins */}
      <style>{`
        @keyframes float-3d {
          0% { transform: translateY(0px) rotateX(10deg) rotateY(-10deg) scale(1); box-shadow: -10px 10px 20px rgba(0,0,0,0.5), 0 0 20px rgba(217,70,239,0.2); }
          50% { transform: translateY(-10px) rotateX(12deg) rotateY(-5deg) scale(1.02); box-shadow: -15px 15px 30px rgba(0,0,0,0.6), 0 0 40px rgba(217,70,239,0.4); }
          100% { transform: translateY(0px) rotateX(10deg) rotateY(-10deg) scale(1); box-shadow: -10px 10px 20px rgba(0,0,0,0.5), 0 0 20px rgba(217,70,239,0.2); }
        }
        @keyframes reveal-up {
          0% { opacity: 0; transform: translateY(40px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-float-3d { 
          animation: float-3d 4s ease-in-out infinite; 
          transform-style: preserve-3d;
        }
        .animate-reveal { 
          animation: reveal-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; 
        }
      `}</style>

      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-16 relative z-10">
        <Link
          to="/home"
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:text-neutral-400 dark:hover:text-white uppercase tracking-wider mb-8 sm:mb-12 transition-colors"
        >
          &larr; Back to Home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-neutral-900/40 border border-zinc-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl sticky top-8 shadow-sm dark:shadow-none">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2 uppercase tracking-wide">
                Target Role Details
              </h3>
              <p className="text-zinc-600 dark:text-neutral-400 text-xs mb-8">
                Initialize analysis by providing your credentials and target role.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 3D Animated File Upload */}
                <div className="flex flex-col perspective-[1000px]">
                  <label className="text-xs font-bold text-zinc-700 dark:text-neutral-400 uppercase tracking-wider mb-3">
                    Resume Document
                  </label>
                  
                  <div className="relative w-full h-36 flex items-center justify-center cursor-pointer group" onClick={() => document.getElementById('resumeUpload').click()}>
                    <input
                      id="resumeUpload"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    
                    {!resumeFile ? (
                      // Empty Dropzone State
                      <div className="absolute inset-0 rounded-xl border-2 border-dashed border-zinc-300 dark:border-neutral-700 bg-zinc-50 dark:bg-neutral-900/50 group-hover:bg-zinc-100 dark:group-hover:bg-neutral-800 group-hover:border-zinc-400 dark:group-hover:border-neutral-500 transition-all flex flex-col items-center justify-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-white dark:bg-neutral-800 border border-zinc-200 dark:border-transparent flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                          <span className="text-xl">📄</span>
                        </div>
                        <span className="text-xs font-bold text-zinc-600 dark:text-neutral-400 uppercase tracking-widest">Click to Upload</span>
                        <span className="text-[10px] text-zinc-400 dark:text-neutral-500">PDF / DOCX</span>
                      </div>
                    ) : (
                      // 3D Animated Active State
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-[80%] h-full bg-gradient-to-br from-zinc-800 to-zinc-900 dark:from-neutral-800 dark:to-neutral-900 border border-fuchsia-500/50 rounded-xl flex flex-col items-center justify-center gap-2 animate-float-3d relative overflow-hidden text-white">
                          {/* Inner glowing element */}
                          <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
                          
                          <span className="text-3xl drop-shadow-lg z-10">📑</span>
                          <div className="text-center z-10 px-4">
                            <p className="text-xs font-bold text-fuchsia-400 truncate w-full">{resumeFile.name}</p>
                            <p className="text-[10px] text-neutral-300 dark:text-neutral-400 mt-1 uppercase tracking-wider">Ready for scan</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Job Description Input */}
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-zinc-700 dark:text-neutral-400 uppercase tracking-wider mb-3">
                    Job Description
                  </label>
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the responsibilities, required tech stack, or JD here..."
                    rows="8"
                    disabled={loading}
                    className="bg-zinc-50 dark:bg-neutral-950 border border-zinc-200 dark:border-neutral-800 focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 text-zinc-900 dark:text-neutral-200 p-4 rounded-xl text-sm focus:outline-none placeholder:text-zinc-400 dark:placeholder:text-neutral-600 transition-all resize-none leading-relaxed shadow-sm dark:shadow-inner"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="relative w-full py-4 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 disabled:opacity-50 font-black text-xs uppercase tracking-[0.2em] rounded-xl transition-all cursor-pointer overflow-hidden group shadow-md"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-center justify-center gap-3">
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin" />
                        Generating Insight...
                      </>
                    ) : (
                      <>
                        <span>
                          {activeTab === 'match' && 'Analyze Alignment'}
                          {activeTab === 'cover-letter' && 'Generate Letter'}
                          {activeTab === 'interview-prep' && 'Create Mock Interview'}
                        </span>
                        <span className="text-sm">✨</span>
                      </>
                    )}
                  </div>
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: AI Outputs */}
          <div className="lg:col-span-8 space-y-8">

            {/* Navigation Tabs */}
            <div className="flex flex-wrap sm:flex-nowrap p-1 bg-zinc-100 dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-xl w-full sm:w-fit mb-8 gap-1 sm:gap-0">
              {['match', 'cover-letter', 'interview-prep'].map((tabName) => (
                <button
                  key={tabName}
                  onClick={() => setActiveTab(tabName)}
                  className={`flex-1 sm:flex-none text-center px-4 sm:px-8 py-3 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    activeTab === tabName 
                      ? 'bg-white text-zinc-900 shadow-md border border-zinc-200 dark:bg-neutral-800 dark:text-white dark:border-neutral-700' 
                      : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200/60 dark:text-neutral-500 dark:hover:text-neutral-300 dark:hover:bg-neutral-800/50'
                  }`}
                >
                  {tabName.replace('-', ' ')}
                </button>
              ))}
            </div>

            {error && (
              <div className="p-5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium rounded-xl flex items-center gap-3 animate-reveal">
                <span className="text-lg">⚠</span> {error}
              </div>
            )}

            {/* Loading Skeleton */}
            {loading && (
              <div className="space-y-6">
                <div className="p-8 bg-neutral-900/30 border border-neutral-800 rounded-3xl animate-pulse flex flex-col sm:flex-row items-center gap-6">
                  <div className="w-24 h-24 bg-neutral-800 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.05)]"></div>
                  <div className="flex-1 w-full space-y-4">
                    <div className="h-4 bg-neutral-800 rounded w-1/3"></div>
                    <div className="h-3 bg-neutral-800 rounded w-2/3"></div>
                    <div className="h-3 bg-neutral-800 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="p-8 bg-neutral-900/30 border border-neutral-800 rounded-3xl animate-pulse space-y-4">
                  <div className="h-4 bg-neutral-800 rounded w-1/4 mb-6"></div>
                  <div className="h-3 bg-neutral-800 rounded w-full"></div>
                  <div className="h-3 bg-neutral-800 rounded w-full"></div>
                  <div className="h-3 bg-neutral-800 rounded w-5/6"></div>
                </div>
              </div>
            )}

            {/* Empty States */}
            {!loading && !error && (
              <>
                {activeTab === 'match' && !report && (
                  <EmptyState title="Awaiting Data" desc="Upload your resume and input the JD to reveal your alignment score." icon="📊" />
                )}
                {activeTab === 'cover-letter' && !coverLetter && (
                  <EmptyState title="Ready to Write" desc="Provide context to generate a highly tailored, professional cover letter." icon="✉️" />
                )}
                {activeTab === 'interview-prep' && !interviewPrep && (
                  <EmptyState title="Prep Mode" desc="Generate custom technical and behavioral questions based on your profile gap." icon="🎤" />
                )}
              </>
            )}

            {/* Match Score Results */}
            {!loading && activeTab === 'match' && report && (
              <div className="space-y-8 animate-reveal">
                {/* Score Card */}
                <div className={`p-8 sm:p-10 border rounded-3xl flex flex-col sm:flex-row items-center gap-8 ${getScoreColor(report.matchPercentage)}`}>
                  <div className="relative w-32 h-32 rounded-full border-8 border-current flex items-center justify-center text-4xl font-black shrink-0 bg-white/80 dark:bg-black/40 text-zinc-900 dark:text-white backdrop-blur shadow-sm">
                    {report.matchPercentage}%
                    <div className="absolute inset-0 rounded-full bg-current opacity-20 blur-xl"></div>
                  </div>
                  <div className="text-center sm:text-left">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-2">Alignment Score</h3>
                    <p className="text-zinc-700 dark:text-neutral-300 text-sm leading-relaxed max-w-lg">
                      {report.matchPercentage >= 75
                        ? "Excellent alignment! Your profile demonstrates strong keyword matching. You are a highly competitive candidate for this role."
                        : report.matchPercentage >= 45
                          ? "Moderate alignment. You have foundational matching credentials, but bridging the missing skill gaps will significantly improve compatibility."
                          : "Low alignment. Consider highlighting more matching skills, tools, or relevant projects to grab the recruiter's attention."}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 hover:border-fuchsia-500/50 transition-colors shadow-sm dark:shadow-none">
                    <h4 className="text-xs font-black text-fuchsia-600 dark:text-fuchsia-400 uppercase tracking-widest mb-6 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-fuchsia-500/10 flex items-center justify-center">✔</span> 
                      Matching Strengths
                    </h4>
                    {report.strengths?.length > 0 ? (
                      <ul className="space-y-4">
                        {report.strengths.map((str, idx) => (
                          <li key={idx} className="text-zinc-700 dark:text-neutral-300 text-sm leading-relaxed flex items-start gap-3">
                            <span className="text-fuchsia-500 mt-1">✦</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-zinc-400 dark:text-neutral-600 text-sm italic">No direct matching strengths identified.</p>
                    )}
                  </div>

                  {/* Missing Skills */}
                  <div className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 hover:border-amber-500/50 transition-colors shadow-sm dark:shadow-none">
                    <h4 className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest mb-6 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-500/10 flex items-center justify-center">⚠</span> 
                      Missing Keywords
                    </h4>
                    {report.missingSkills?.length > 0 ? (
                      <ul className="space-y-4">
                        {report.missingSkills.map((sk, idx) => (
                          <li key={idx} className="text-zinc-700 dark:text-neutral-300 text-sm leading-relaxed flex items-start gap-3">
                            <span className="text-amber-500 mt-1">✦</span>
                            <span>{sk}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-zinc-400 dark:text-neutral-600 text-sm italic">No critical missing keywords identified.</p>
                    )}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-sm dark:shadow-none">
                  <h4 className="text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-widest mb-6 flex items-center gap-3">
                    <span className="text-xl">✨</span> Actionable Playbook
                  </h4>
                  {report.recommendations?.length > 0 ? (
                    <div className="space-y-4">
                      {report.recommendations.map((rec, idx) => (
                        <div key={idx} className="p-5 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-neutral-800 rounded-2xl text-zinc-700 dark:text-neutral-300 text-sm leading-relaxed flex gap-4 items-start">
                          <span className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-neutral-800 text-zinc-700 dark:text-neutral-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-zinc-400 dark:text-neutral-600 text-sm italic">No specific suggestions generated.</p>
                  )}
                </div>
              </div>
            )}

            {/* Cover Letter Results */}
            {!loading && activeTab === 'cover-letter' && coverLetter && (
              <div className="space-y-6 animate-reveal">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Generated Cover Letter</h3>
                  <button
                    onClick={copyToClipboard}
                    className="px-5 py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <span>📋</span> Copy to Clipboard
                  </button>
                </div>
                <div className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-8 sm:p-10 shadow-xl relative">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-fuchsia-500 to-purple-600 rounded-t-3xl"></div>
                  <p className="text-zinc-800 dark:text-neutral-300 text-[15px] leading-loose whitespace-pre-wrap font-serif">
                    {coverLetter}
                  </p>
                </div>
              </div>
            )}

            {/* Interview Prep Results */}
            {!loading && activeTab === 'interview-prep' && interviewPrep && (
              <div className="space-y-8 animate-reveal">
                <div className="border-b border-zinc-200 dark:border-neutral-800 pb-6">
                  <h3 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Tailored Interview Simulation</h3>
                  <p className="text-zinc-600 dark:text-neutral-400 text-sm mt-2 max-w-2xl">
                    These targeted questions were dynamically generated by finding the gaps between your resume and the provided job description.
                  </p>
                </div>

                <div className="space-y-6">
                  {interviewPrep.questions?.map((q, idx) => (
                    <div key={idx} className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 hover:border-zinc-300 dark:hover:border-neutral-700 transition-colors group shadow-sm dark:shadow-none">
                      <div className="flex justify-between items-start mb-5">
                        <span className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest ${
                            q.type?.toLowerCase() === 'technical'
                              ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                              : 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 border border-fuchsia-500/20'
                          }`}>
                          {q.type || 'Behavioral'}
                        </span>
                        <span className="text-zinc-400 dark:text-neutral-600 text-sm font-black uppercase tracking-widest group-hover:text-zinc-700 dark:group-hover:text-neutral-400 transition-colors">
                          Q {idx + 1}
                        </span>
                      </div>

                      <h4 className="text-lg md:text-xl font-medium text-zinc-900 dark:text-white mb-4 leading-snug">
                        "{q.question}"
                      </h4>

                      <div className="bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-neutral-800 rounded-2xl p-5 mt-6">
                        <h5 className="text-[10px] font-bold text-zinc-500 dark:text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                          <span>💡</span> Rationale
                        </h5>
                        <p className="text-zinc-600 dark:text-neutral-400 text-sm leading-relaxed">{q.reasoning}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

// Polished Empty State Component for Dark & Light Themes
const EmptyState = ({ title, desc, icon }) => (
  <div className="bg-white dark:bg-neutral-900/30 border border-dashed border-zinc-300 dark:border-neutral-800 rounded-3xl p-16 text-center h-full min-h-[400px] flex flex-col items-center justify-center shadow-sm dark:shadow-none">
    <div className="w-20 h-20 bg-zinc-50 dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-inner">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3 tracking-tight">{title}</h3>
    <p className="text-zinc-500 dark:text-neutral-500 text-sm max-w-sm mx-auto leading-relaxed">
      {desc}
    </p>
  </div>
);

export default CareerTools;