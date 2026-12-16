import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE, fetchWithFallback } from '../lib/api';
import { getToken } from '../lib/auth';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';
import { ParallaxTilt, ParallaxBackground } from '../components/ui/Parallax';
import { 
  UploadCloud, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Tag, 
  RefreshCw, 
  Loader2, 
  ChevronRight
} from 'lucide-react';

const AtsChecker = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setError(null);
    }
  };

  const handleBoxClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF or DOCX resume file.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const token = getToken() || localStorage.getItem('auth_token');
      const response = await fetchWithFallback('/api/resume/ats-check', {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(resData.error || resData.message || `Server error (${response.status})`);
      }

      if (resData.success && resData.data) {
        setResult(resData.data);
      } else {
        throw new Error(resData.error || 'Failed to analyze resume.');
      }
    } catch (err) {
      console.error('ATS Upload Error:', err);
      if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
        setError(`Unable to connect to backend server at ${API_BASE}. Please make sure the backend server is running.`);
      } else {
        setError(err.message || 'Server error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper to get strictly functional score colors
  const getScoreStatus = (score) => {
    if (score >= 80) return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Great Fit', shadow: 'shadow-emerald-500/20' };
    if (score >= 50) return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Needs Work', shadow: 'shadow-amber-500/20' };
    return { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'High Risk', shadow: 'shadow-red-500/20' };
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] font-sans relative overflow-x-hidden transition-colors duration-200"
    >
      <div className="noise-overlay opacity-20 pointer-events-none absolute inset-0 mix-blend-overlay" />
      <ParallaxBackground />

      <Navbar />

      <main className="z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-12 mt-4 sm:mt-8 pb-20 relative">
        
        {/* Header Title */}
        <header className="border-b border-zinc-200 dark:border-white/10 pb-6 sm:pb-8 mb-8 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-black uppercase tracking-tighter leading-none text-zinc-900 dark:text-white">
            Resume <span className="text-zinc-500">Scanner</span>
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm md:text-base mt-4 max-w-2xl leading-relaxed font-medium">
            Upload your resume to get instant enterprise-grade ATS feedback. Identify structural mistakes, missing keywords, and receive actionable optimization steps.
          </p>
        </header>

        {/* Upload Section */}
        {!result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
          >
            <form onSubmit={handleUpload} className="space-y-6">
              
              <div style={{ perspective: '1200px' }}>
                <AnimatePresence mode="wait">
                  {!file ? (
                    <motion.div
                      key="upload-box"
                      initial={{ opacity: 0, rotateX: -15, scale: 0.95 }}
                      animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                      exit={{ opacity: 0, rotateX: 15, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      onClick={handleBoxClick}
                    >
                      <GlassCard 
                        className="flex flex-col items-center justify-center text-center group cursor-pointer border-dashed border-2 border-zinc-300 dark:border-white/10 hover:border-zinc-500 bg-white dark:bg-white/5 hover:bg-zinc-50 dark:hover:bg-white/10 transition-all p-8 sm:p-16 rounded-3xl shadow-sm dark:shadow-none"
                      >
                        <div className="w-16 h-16 bg-zinc-100 dark:bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-zinc-200 dark:border-white/10 group-hover:border-zinc-500 transition-colors shadow-sm">
                          <UploadCloud className="w-8 h-8 text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                        </div>
                        
                        <h3 className="text-xl font-display font-bold uppercase tracking-tight mb-2 text-zinc-900 dark:text-white">
                          Select Resume File
                        </h3>
                        
                        <p className="text-zinc-500 text-sm mb-6 max-w-xs leading-relaxed">
                          Supports PDF or DOCX format. Standard formatting is recommended.
                        </p>

                        <div className="px-6 py-3 border border-zinc-300 dark:border-white/20 group-hover:border-zinc-600 dark:group-hover:border-white text-zinc-800 dark:text-white font-bold uppercase tracking-widest text-xs rounded-xl shadow-sm transition-all">
                          Browse Files
                        </div>
                      </GlassCard>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="file-selected"
                      initial={{ opacity: 0, rotateY: -90, z: -200 }}
                      animate={{ opacity: 1, rotateY: 0, z: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 120, damping: 15 }}
                    >
                      <GlassCard 
                        className="flex flex-col items-center justify-center text-center border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 shadow-xl dark:shadow-2xl p-8 sm:p-16 rounded-3xl relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-tr from-zinc-500/5 to-transparent opacity-50" />
                        
                        {/* 3D Levitating Document */}
                        <motion.div 
                          animate={{ y: [0, -12, 0] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                          className="w-24 h-32 bg-white rounded-lg shadow-xl mb-8 relative flex flex-col items-center border border-zinc-200"
                          style={{ transformStyle: 'preserve-3d', transform: 'rotateY(-15deg) rotateX(10deg)' }}
                        >
                          <div className="absolute inset-x-0 top-0 h-8 bg-zinc-100 rounded-t-lg border-b border-zinc-200 flex items-center px-3">
                            <FileText className="w-4 h-4 text-zinc-400" />
                          </div>
                          <div className="flex-1 w-full p-3 pt-10 space-y-2">
                            <div className="w-full h-1.5 bg-zinc-200 rounded-full" />
                            <div className="w-5/6 h-1.5 bg-zinc-200 rounded-full" />
                            <div className="w-4/6 h-1.5 bg-zinc-200 rounded-full" />
                            <div className="w-full h-1.5 bg-zinc-200 rounded-full mt-4" />
                          </div>
                          
                          <div className="absolute -bottom-3 -right-3 bg-emerald-500 rounded-full p-1.5 shadow-lg shadow-emerald-500/30 border-2 border-white dark:border-zinc-900">
                            <CheckCircle className="w-5 h-5 text-white dark:text-black" />
                          </div>
                        </motion.div>

                        <h3 className="text-xl font-display font-bold uppercase tracking-tight text-zinc-900 dark:text-white mb-2 z-10">
                          Document Ready
                        </h3>
                        
                        <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-6 z-10 max-w-xs truncate px-4">
                          {file.name}
                        </p>

                        <button 
                          type="button"
                          onClick={handleBoxClick}
                          className="px-6 py-2 border border-zinc-300 dark:border-white/20 hover:border-zinc-600 dark:hover:border-white text-zinc-800 dark:text-white font-bold uppercase tracking-widest text-xs rounded-xl shadow-sm transition-all z-10 bg-zinc-100 dark:bg-black/50 cursor-pointer"
                        >
                          Change File
                        </button>
                      </GlassCard>
                    </motion.div>
                  )}
                </AnimatePresence>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 rounded-2xl text-sm font-semibold"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p>{error}</p>
                </motion.div>
              )}

              <Button
                type="submit"
                disabled={loading || !file}
                className={`w-full py-4 text-sm font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer ${
                  loading || !file 
                    ? 'bg-zinc-100 dark:bg-white/10 text-zinc-400 dark:text-zinc-500 cursor-not-allowed border border-zinc-200 dark:border-white/5' 
                    : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 shadow-xl'
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Document...
                  </>
                ) : (
                  <>
                    Scan Resume Now <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        )}

        {/* 3D Results Dashboard */}
        {result && (
          <div style={{ perspective: '2000px' }}>
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.15 }
                }
              }}
              className="space-y-8"
              style={{ transformStyle: 'preserve-3d' }}
            >
              
              {/* Score Grid Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

                {/* Overall Score Card (3D Flipped Entry) */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, rotateY: -30, x: -50, z: -100 },
                    visible: { opacity: 1, rotateY: 0, x: 0, z: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
                  }}
                  className="lg:col-span-4 h-full"
                >
                  <ParallaxTilt className="h-full">
                    <GlassCard className="h-full flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 rounded-3xl relative overflow-hidden shadow-xl dark:shadow-2xl">
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-10 block z-10">ATS Compatibility</span>
                      
                      {/* Levitating 3D Score Circle */}
                      <motion.div 
                        animate={{ y: [0, -12, 0], rotateX: [5, -5, 5] }}
                        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                        className={`relative w-48 h-48 rounded-full flex items-center justify-center border-[6px] shadow-2xl bg-zinc-50 dark:bg-black ${getScoreStatus(result.atsScore).border} ${getScoreStatus(result.atsScore).shadow}`}
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        <div className="text-center transform translate-z-10" style={{ transform: 'translateZ(30px)' }}>
                          <span className={`text-7xl font-display font-black tracking-tighter leading-none block drop-shadow-lg ${getScoreStatus(result.atsScore).color}`}>
                            {result.atsScore}
                          </span>
                          <span className="text-xs uppercase tracking-wider font-bold text-zinc-500 mt-2 block">Score</span>
                        </div>
                      </motion.div>
                      
                      <h4 className={`mt-10 text-xl font-display font-bold uppercase tracking-tight z-10 ${getScoreStatus(result.atsScore).color}`}>
                        {getScoreStatus(result.atsScore).label}
                      </h4>
                    </GlassCard>
                  </ParallaxTilt>
                </motion.div>

                {/* Summary & Subscores (3D Fold Down) */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, rotateX: 30, y: -50, z: -100 },
                    visible: { opacity: 1, rotateX: 0, y: 0, z: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
                  }}
                  className="lg:col-span-8 h-full"
                >
                  <ParallaxTilt className="h-full">
                    <GlassCard className="h-full flex flex-col justify-between p-8 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl shadow-sm dark:shadow-xl hover:bg-zinc-50/50 dark:hover:bg-white/10 transition-colors">
                      <div>
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 block">Analysis Overview</span>
                        <p className="text-lg leading-relaxed text-zinc-700 dark:text-zinc-300 font-medium">
                          {result.summary}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-8 border-t border-zinc-200 dark:border-white/10 pt-8">
                        <div className={`p-5 border rounded-2xl flex flex-col justify-center ${getScoreStatus(result.formattingScore).bg} ${getScoreStatus(result.formattingScore).border}`}>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">Formatting Score</span>
                          <span className={`text-3xl font-display font-black ${getScoreStatus(result.formattingScore).color}`}>
                            {result.formattingScore} <span className="text-lg opacity-50">/ 100</span>
                          </span>
                        </div>
                        <div className={`p-5 border rounded-2xl flex flex-col justify-center ${getScoreStatus(result.contentScore).bg} ${getScoreStatus(result.contentScore).border}`}>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">Content Score</span>
                          <span className={`text-3xl font-display font-black ${getScoreStatus(result.contentScore).color}`}>
                            {result.contentScore} <span className="text-lg opacity-50">/ 100</span>
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  </ParallaxTilt>
                </motion.div>
              </div>

              {/* Mistakes & Recommendations Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Mistakes Column */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, rotateY: 20, x: 50 },
                    visible: { opacity: 1, rotateY: 0, x: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
                  }}
                >
                  <ParallaxTilt className="h-full">
                    <GlassCard className="h-full p-8 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl shadow-sm dark:shadow-xl">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-red-500/10 rounded-lg">
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        </div>
                        <h3 className="text-lg font-display font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Identified Mistakes</h3>
                      </div>
                      <ul className="space-y-4">
                        {result.mistakes.map((mistake, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed border-b border-zinc-100 dark:border-white/5 pb-4 text-zinc-700 dark:text-zinc-300 last:border-0 last:pb-0">
                            <span className="text-red-500 font-bold mt-0.5 shrink-0">•</span>
                            <span>{mistake}</span>
                          </li>
                        ))}
                      </ul>
                    </GlassCard>
                  </ParallaxTilt>
                </motion.div>

                {/* Actionable Improvements Column */}
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, rotateY: 20, x: 50 },
                    visible: { opacity: 1, rotateY: 0, x: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
                  }}
                >
                  <ParallaxTilt className="h-full">
                    <GlassCard className="h-full p-8 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl shadow-sm dark:shadow-xl">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-emerald-500/10 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-emerald-500" />
                        </div>
                        <h3 className="text-lg font-display font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Recommended Steps</h3>
                      </div>
                      <ul className="space-y-4">
                        {result.improvements.map((improvement, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed border-b border-zinc-100 dark:border-white/5 pb-4 text-zinc-700 dark:text-zinc-300 last:border-0 last:pb-0">
                            <span className="text-emerald-500 font-bold mt-0.5 shrink-0">✓</span>
                            <span>{improvement}</span>
                          </li>
                        ))}
                      </ul>
                    </GlassCard>
                  </ParallaxTilt>
                </motion.div>

              </div>

              {/* Keyword tag cloud */}
              {result.missingKeywords && result.missingKeywords.length > 0 && (
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, rotateX: -20, y: 50 },
                    visible: { opacity: 1, rotateX: 0, y: 0, transition: { type: 'spring', stiffness: 100, damping: 20 } }
                  }}
                >
                  <ParallaxTilt>
                    <GlassCard className="p-8 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-3xl shadow-sm dark:shadow-xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg shadow-inner">
                          <Tag className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
                        </div>
                        <h3 className="text-lg font-display font-bold uppercase tracking-tight text-zinc-900 dark:text-white">Missing Keywords</h3>
                      </div>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                        Adding these industry-specific skills and keywords to your resume will significantly boost ATS search matching.
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {result.missingKeywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-300 rounded-lg text-xs font-semibold tracking-wide uppercase shadow-sm hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-black dark:hover:text-white transition-colors cursor-default"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </GlassCard>
                  </ParallaxTilt>
                </motion.div>
              )}

              {/* Action Bar */}
              <motion.div 
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1 }
                }}
                className="flex justify-end pt-4"
              >
                <button
                  onClick={() => { setFile(null); setResult(null); }}
                  className="flex items-center gap-2 px-6 py-3 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white font-bold uppercase tracking-widest text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  Scan Another Resume
                </button>
              </motion.div>

            </motion.div>
          </div>
        )}
      </main>
    </motion.div>
  );
};

export default AtsChecker;