import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { fetchWithFallback } from '../lib/api';

const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
export const QUICK_PORTFOLIO_STORAGE_KEY = 'quick_portfolio_data';

const STEPS = [
  { id: 'upload', label: 'Uploading PDF' },
  { id: 'read', label: 'Reading PDF' },
  { id: 'extract', label: 'Extracting details' },
  { id: 'build', label: 'Building portfolio' },
];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function QuickGenerate() {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [error, setError] = useState(null);

  const validateAndSelectFile = (candidate) => {
    setError(null);
    if (!candidate) return;

    const name = (candidate.name || '').toLowerCase();
    const mime = (candidate.type || '').toLowerCase();
    if (!name.endsWith('.pdf') && mime !== 'application/pdf') {
      setError('Invalid file format. Please upload a PDF (.pdf) resume.');
      return;
    }

    if (candidate.size === 0) {
      setError('The selected PDF file is empty (0 bytes). Please choose a valid resume PDF.');
      return;
    }

    if (candidate.size > MAX_SIZE_BYTES) {
      setError(`File size (${formatBytes(candidate.size)}) exceeds the ${MAX_SIZE_MB} MB limit.`);
      return;
    }

    setFile(candidate);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isProcessing) return;
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) validateAndSelectFile(dropped);
  };

  const handleGenerate = async () => {
    if (!file || isProcessing) return;

    setIsProcessing(true);
    setError(null);
    setActiveStep(0);

    // Advance visual stepper smoothly while backend processes
    const t1 = setTimeout(() => setActiveStep((s) => Math.max(s, 1)), 450);
    const t2 = setTimeout(() => setActiveStep((s) => Math.max(s, 2)), 1100);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const response = await fetchWithFallback('/api/resume/generate', {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        const errMsg =
          payload?.error?.message ||
          payload?.message ||
          'Failed to process resume. Please ensure it is a readable text-based PDF.';
        throw new Error(errMsg);
      }

      setActiveStep(3);

      const resultData = {
        profile: payload.profile,
        meta: payload.meta || { parser: 'llm' },
        createdAt: Date.now(),
      };

      try {
        sessionStorage.setItem(QUICK_PORTFOLIO_STORAGE_KEY, JSON.stringify(resultData));
      } catch {
        // Ignore storage quota errors; location.state still carries data
      }

      setTimeout(() => {
        navigate('/generate/preview', { state: resultData });
      }, 450);
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      setActiveStep(-1);
      setIsProcessing(false);
      setError(
        err?.message === 'Failed to fetch'
          ? 'Network error: Unable to reach the server. Please check that the backend is running.'
          : err?.message || 'An unexpected error occurred while generating your portfolio.'
      );
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
    }
  };

  const handleReset = () => {
    setError(null);
    setFile(null);
    setActiveStep(-1);
    setIsProcessing(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-3xl px-4 pt-28 pb-16 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 mb-4">
            <Sparkles className="h-3.5 w-3.5" />
            Zero-Login Instant Portfolio
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Upload your resume, get a{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              live portfolio
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            No sign-up or manual forms required. Drop your PDF resume below and we will extract your profile and build a responsive static portfolio automatically.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
          {/* Dropzone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload PDF resume dropzone"
            onClick={() => !isProcessing && inputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isProcessing) {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!isProcessing) setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isProcessing
                ? 'border-slate-700 bg-slate-900/40 cursor-not-allowed opacity-70'
                : isDragging
                ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]'
                : 'border-slate-700 hover:border-indigo-500/70 hover:bg-slate-800/40'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              disabled={isProcessing}
              className="hidden"
              onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
            />

            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <UploadCloud className="h-8 w-8" />
            </div>

            <p className="text-base sm:text-lg font-semibold text-white">
              {isDragging ? 'Drop your PDF resume here' : 'Drag & drop your PDF resume'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              or <span className="text-indigo-400 font-semibold underline underline-offset-2">browse from your device</span> • PDF up to {MAX_SIZE_MB} MB
            </p>
          </div>

          {/* Selected File Chip */}
          {file && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/60 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{file.name}</p>
                  <p className="text-xs text-slate-400">{formatBytes(file.size)}</p>
                </div>
              </div>
              {!isProcessing && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Remove selected file"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {/* Error Card */}
          {error && (
            <div role="alert" className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-rose-200">Could not generate portfolio</p>
                  <p className="text-xs sm:text-sm text-rose-300/90 mt-0.5">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 px-3.5 py-2 text-xs font-semibold text-rose-200 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          )}

          {/* Progress Stepper */}
          {isProcessing && (
            <div className="mt-6 space-y-3" aria-live="polite">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {STEPS.map((step, idx) => {
                  const done = activeStep > idx;
                  const current = activeStep === idx;
                  return (
                    <div
                      key={step.id}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : current
                          ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-200'
                          : 'border-slate-800 bg-slate-900/50 text-slate-500'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : current ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-400" />
                      ) : (
                        <span className="h-4 w-4 shrink-0 rounded-full border border-slate-700" />
                      )}
                      <span className="truncate">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-6">
            <button
              type="button"
              disabled={!file || isProcessing}
              onClick={handleGenerate}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-xl shadow-indigo-500/20 transition hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Generating Portfolio...</span>
                </>
              ) : (
                <>
                  <span>Generate Portfolio Now</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

