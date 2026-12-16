import React, { useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { UploadCloud, Edit3, Info, ArrowLeft, Download, ExternalLink, Copy } from 'lucide-react';
import { toast } from 'sonner';
import FlagshipPortfolioTemplate from '../components/FlagshipPortfolioTemplate';
import ErrorBoundary from '../components/ErrorBoundary';
import { QUICK_PORTFOLIO_STORAGE_KEY } from './QuickGenerate';
import { isAuthenticated } from '../lib/auth';
import { buildStaticPortfolioHtml } from '../lib/staticSiteBuilder';

function loadSavedData(state) {
  if (state?.profile) return state;
  try {
    const raw = sessionStorage.getItem(QUICK_PORTFOLIO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.profile) return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

export default function QuickPortfolioPreview() {
  const location = useLocation();
  const navigate = useNavigate();
  const loggedIn = isAuthenticated();

  const data = useMemo(() => loadSavedData(location.state), [location.state]);

  if (!data?.profile) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
            <UploadCloud className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-white">No generated portfolio yet</h1>
          <p className="mt-2 text-sm text-slate-400">
            Upload your PDF resume on the Quick Generate page to build your portfolio automatically.
          </p>
          <Link
            to="/generate"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Go to Quick Generate
          </Link>
        </div>
      </div>
    );
  }

  const isFallback = data?.meta?.parser === 'fallback';

  const handleDownloadStatic = () => {
    const html = buildStaticPortfolioHtml(data.profile);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (data.profile?.name || 'portfolio')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.download = `${safeName || 'portfolio'}-index.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success('Static portfolio (index.html) downloaded!');
  };

  const handleOpenInNewTab = () => {
    const html = buildStaticPortfolioHtml(data.profile);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyPreviewLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Preview link copied to clipboard!');
    } catch {
      toast.error('Could not copy link automatically.');
    }
  };

  return (
    <ErrorBoundary>
      <div className="relative">
        {/* Top Action Bar */}
        <div className="bg-slate-900/95 border-b border-slate-800 px-4 py-2.5 print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/generate"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                Upload Another
              </Link>

              <button
                type="button"
                onClick={handleDownloadStatic}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Portfolio (Static Site)
              </button>

              <button
                type="button"
                onClick={handleOpenInNewTab}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open in New Tab
              </button>

              <button
                type="button"
                onClick={handleCopyPreviewLink}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </button>

              {loggedIn && (
                <button
                  type="button"
                  onClick={() => navigate('/provide-data/template1', { state: { quickProfile: data.profile } })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 hover:bg-indigo-500/25 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Details
                </button>
              )}
            </div>

            {isFallback && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-200">
                <Info className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>Generated using basic parsing</span>
              </div>
            )}
          </div>
        </div>

        <FlagshipPortfolioTemplate profile={data.profile} />
      </div>
    </ErrorBoundary>
  );
}

