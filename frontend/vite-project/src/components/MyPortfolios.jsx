import { API_BASE } from '../lib/api';
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import CustomSlugModal from "./CustomSlugModal";
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';
import ShareModal from './ShareModal';
import { toast } from 'sonner';
import { PortfolioCardSkeleton } from './ui/Skeletons';
import { Search, Eye, Globe, Lock, Plus, Sparkles, ExternalLink, Edit, Trash2, Copy } from 'lucide-react';

/* ---------------- Confirm Delete Modal ---------------- */
const DeleteModal = ({ portfolio, onConfirm, onCancel, isDeleting }) => {
  const fullName = portfolio?.personalInfo?.full_name || portfolio?.full_name || "Untitled Portfolio";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      {/* Premium Dark Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onCancel}
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative z-10 w-full max-w-sm bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-8 shadow-2xl text-zinc-900 dark:text-white"
      >
        {/* Icon */}
        <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-7 h-7 text-red-500"
            animate={isDeleting ? {
              y: [0, -4, 0],
              rotate: [0, -8, 8, -8, 8, 0],
              scale: [1, 1.1, 1]
            } : {}}
            transition={isDeleting ? { repeat: Infinity, duration: 0.8 } : {}}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
          </motion.svg>
        </div>

        <h3 className="text-xl font-bold text-zinc-900 dark:text-white text-center mb-2 tracking-tight">
          Delete Portfolio?
        </h3>
        <p className="text-zinc-600 dark:text-neutral-400 text-sm text-center leading-relaxed mb-8">
          Are you sure you want to permanently delete{" "}
          <span className="text-zinc-900 dark:text-neutral-200 font-semibold">"{fullName}"</span>? This action cannot be undone.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-neutral-800 dark:hover:bg-neutral-700 dark:text-neutral-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 font-bold text-xs uppercase tracking-wider transition-colors relative overflow-hidden cursor-pointer"
          >
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

/* ---------------- Main Component ---------------- */
const MyPortfolios = () => {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Custom link modal state
  const [customSlugTarget, setCustomSlugTarget] = useState(null);

  // Toggle loading state
  const [togglingId, setTogglingId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyPortfolios = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("auth_token");
        const res = await fetch(`${API_BASE}/api/portfolio/my-portfolios`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        const result = await res.json();
        if (res.ok) {
          if (result.success && result.data) setPortfolios(result.data);
          else if (Array.isArray(result)) setPortfolios(result);
          else setPortfolios([]);
        } else {
          setError(result.message || "Failed to fetch your portfolios.");
        }
      } catch (err) {
        console.error("Error fetching portfolios:", err);
        setError("Something went wrong while connecting to the server.");
      } finally {
        setLoading(false);
      }
    };
    fetchMyPortfolios();
  }, []);

  const handleCardClick = (portfolio) => {
    const portfolioId = portfolio._id || portfolio.id;
    const templateId = portfolio.templateId || portfolio.template_id || "template1";
    if (portfolioId) navigate(`/portfolio/${templateId}/${portfolioId}`);
  };

  const handleEditClick = (e, portfolio) => {
    e.stopPropagation();
    const portfolioId = portfolio._id || portfolio.id;
    navigate(`/edit-portfolio/${portfolioId}`);
  };

  const handleDeleteClick = (e, portfolio) => {
    e.stopPropagation();
    setDeleteError(null);
    setDeleteTarget(portfolio);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const portfolioId = deleteTarget._id || deleteTarget.id;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`${API_BASE}/api/portfolio/${portfolioId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setPortfolios((prev) => prev.filter((p) => (p._id || p.id) !== portfolioId));
        setDeleteTarget(null);
        toast.success("Portfolio deleted successfully");
      } else {
        setDeleteError(result.message || "Failed to delete portfolio.");
        toast.error(result.message || "Failed to delete portfolio");
      }
    } catch (err) {
      console.error("Delete error:", err);
      setDeleteError("Something went wrong. Please try again.");
      toast.error("Failed to delete portfolio");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    if (!isDeleting) {
      setDeleteTarget(null);
      setDeleteError(null);
    }
  };

  const handleTogglePublic = async (e, portfolio) => {
    e.stopPropagation();
    const portfolioId = portfolio._id || portfolio.id;
    setTogglingId(portfolioId);

    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`${API_BASE}/api/portfolio/${portfolioId}/toggle-public`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setPortfolios((prev) =>
          prev.map((p) => {
            if ((p._id || p.id) === portfolioId) {
              return {
                ...p,
                is_public: result.data.is_public,
                public_slug: result.data.public_slug,
                view_count: result.data.view_count ?? p.view_count,
              };
            }
            return p;
          })
        );
        toast.success(result.data.is_public ? "Portfolio is now public!" : "Portfolio is now private");
      } else {
        toast.error("Failed to update visibility");
      }
    } catch (err) {
      console.error("Toggle public error:", err);
      toast.error("Error changing visibility");
    } finally {
      setTogglingId(null);
    }
  };

  const handleCopyLink = (e, portfolio) => {
    e.stopPropagation();
    const slug = portfolio.public_slug;
    if (!slug) return;
    const publicUrl = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(publicUrl).then(() => {
      toast.success("Portfolio link copied to clipboard!");
    });
  };

  // Stats
  const totalViews = portfolios.reduce((sum, p) => sum + (p.view_count || 0), 0);
  const publicCount = portfolios.filter(p => p.is_public).length;
  const privateCount = portfolios.length - publicCount;

  // Filters
  const filteredPortfolios = portfolios.filter(p => {
    const fullName = (p?.personalInfo?.full_name || p?.full_name || '').toLowerCase();
    const title = (p?.personalInfo?.main_title || p?.main_title || '').toLowerCase();
    const templateUsed = (p?.templateId || p?.template_id || '').toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) ||
      title.includes(searchQuery.toLowerCase()) ||
      templateUsed.includes(searchQuery.toLowerCase());

    if (statusFilter === 'public') return matchesSearch && p.is_public;
    if (statusFilter === 'private') return matchesSearch && !p.is_public;
    return matchesSearch;
  });

  // ---------------- Loading UI ----------------
  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] font-sans relative overflow-x-hidden selection:bg-fuchsia-500/30 transition-colors duration-200">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-16 relative z-10">
          <div className="mb-10 pb-8 border-b border-zinc-200 dark:border-neutral-800">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tighter text-zinc-900 dark:text-white mb-3">
              MY PORTFOLIOS
            </h1>
            <p className="text-zinc-600 dark:text-neutral-400 text-sm md:text-base">Establishing secure connection to your live sites...</p>
          </div>
          <PortfolioCardSkeleton />
        </div>
      </div>
    );
  }

  // ---------------- Error UI ----------------
  if (error) {
    return (
      <div className="min-h-screen bg-[var(--neo-bg)] flex flex-col items-center justify-center text-[var(--neo-text)] px-6 font-sans transition-colors duration-200">
        <Navbar />
        <div className="max-w-md w-full bg-white dark:bg-neutral-900 border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl">
          <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white mb-3">Connection Interrupted</h3>
          <p className="text-zinc-600 dark:text-neutral-400 text-sm mb-8 leading-relaxed">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-widest hover:bg-zinc-800 dark:hover:bg-neutral-200 transition-colors w-full cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // ---------------- Main UI ----------------
  return (
    <>
      <AnimatePresence>
        {deleteTarget && (
          <DeleteModal
            portfolio={deleteTarget}
            onConfirm={handleDeleteConfirm}
            onCancel={handleDeleteCancel}
            isDeleting={isDeleting}
          />
        )}
      </AnimatePresence>

      {customSlugTarget && (
        <CustomSlugModal
          portfolio={customSlugTarget}
          onClose={() => setCustomSlugTarget(null)}
          onSuccess={(newSlug) => {
            const targetId = customSlugTarget._id || customSlugTarget.id;
            setPortfolios((prev) =>
              prev.map((p) =>
                (p._id || p.id) === targetId ? { ...p, public_slug: newSlug } : p
              )
            );
          }}
        />
      )}

      <div className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] font-sans relative overflow-x-hidden selection:bg-fuchsia-500/30 transition-colors duration-200">
        
        {/* Subtle Background Grid & Glow */}
        <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-fuchsia-900/10 blur-[100px] pointer-events-none z-0"></div>

        <div className="relative z-20">
          <Navbar />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-16 relative z-10">
          
          {/* Top Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-8 border-b border-zinc-200 dark:border-neutral-800">
            <div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter text-zinc-900 dark:text-white">
                MY PORTFOLIOS
              </h1>
              <p className="text-zinc-600 dark:text-neutral-400 text-sm md:text-base mt-4 max-w-xl leading-relaxed">
                Manage your digital footprint. Preview, edit, share, and track engagement analytics across all your deployed assets.
              </p>
            </div>

            <button
              onClick={() => navigate('/viewtemplates')}
              className="px-6 py-4 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black font-black text-xs uppercase tracking-[0.15em] dark:hover:bg-neutral-200 transition-all flex items-center justify-center gap-3 shadow-md dark:shadow-[0_0_20px_rgba(255,255,255,0.1)] shrink-0 group cursor-pointer"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
              <span>Create New</span>
            </button>
          </div>

          {/* Stats Overview Grid Banner */}
          {portfolios.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-10">
              {[
                { label: 'Total Sites', value: portfolios.length, color: 'text-zinc-900 dark:text-white' },
                { label: 'Total Views', value: totalViews, color: 'text-fuchsia-600 dark:text-fuchsia-400' },
                { label: 'Public Links', value: publicCount, color: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Private Drafts', value: privateCount, color: 'text-amber-600 dark:text-amber-400' },
              ].map((stat, i) => (
                <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900/50 border border-zinc-200 dark:border-neutral-800 shadow-sm dark:shadow-inner">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-zinc-500 dark:text-neutral-500 block mb-2">
                    {stat.label}
                  </span>
                  <span className={`text-3xl sm:text-4xl font-black tracking-tighter ${stat.color}`}>
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Search & Filter Bar */}
          {portfolios.length > 0 && (
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-10">
              <div className="relative flex-1 max-w-lg group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-neutral-500 group-focus-within:text-fuchsia-500 dark:group-focus-within:text-fuchsia-400 transition-colors" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, title, or template..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-neutral-600 focus:outline-none focus:border-zinc-400 dark:focus:border-neutral-600 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-neutral-600 transition-all shadow-sm dark:shadow-inner"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-zinc-100 dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 text-xs font-bold uppercase tracking-wider">
                {[
                  { id: 'all', label: `All (${portfolios.length})` },
                  { id: 'public', label: `Public (${publicCount})` },
                  { id: 'private', label: `Private (${privateCount})` }
                ].map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setStatusFilter(filter.id)}
                    className={`px-4 py-2.5 rounded-lg transition-all cursor-pointer ${
                      statusFilter === filter.id 
                        ? 'bg-white text-zinc-900 shadow-md dark:bg-white dark:text-black' 
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-neutral-500 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delete error toast */}
          {deleteError && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 dark:text-red-400 text-sm font-medium flex items-center justify-between">
              <span className="flex items-center gap-2"><span className="text-lg">⚠</span> {deleteError}</span>
              <button onClick={() => setDeleteError(null)} className="text-red-400/50 hover:text-red-400 transition-colors">✕</button>
            </motion.div>
          )}

          {/* Dynamic Content Rendering */}
          {portfolios.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900/30 border border-dashed border-zinc-300 dark:border-neutral-800 rounded-3xl p-16 text-center max-w-3xl mx-auto my-12 flex flex-col items-center justify-center shadow-sm dark:shadow-none">
              <div className="w-20 h-20 bg-zinc-50 dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl shadow-inner">
                📁
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white mb-3">No Portfolios Found</h3>
              <p className="text-zinc-600 dark:text-neutral-500 text-sm max-w-md mx-auto mb-8 leading-relaxed">
                Your workspace is empty. Select a premium template, input your professional credentials, and deploy your first live portfolio.
              </p>
              <button onClick={() => navigate('/viewtemplates')} className="px-8 py-3.5 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black font-bold text-xs uppercase tracking-widest dark:hover:bg-neutral-200 transition-all cursor-pointer shadow-md">
                Browse Templates
              </button>
            </div>
          ) : filteredPortfolios.length === 0 ? (
            <div className="bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 rounded-3xl p-16 text-center max-w-3xl mx-auto shadow-sm dark:shadow-none">
              <p className="text-zinc-600 dark:text-neutral-400 text-sm font-medium mb-6">No portfolios match your current search or filter criteria.</p>
              <button onClick={() => { setSearchQuery(''); setStatusFilter('all'); }} className="px-6 py-3 rounded-xl bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-neutral-800 dark:text-white font-bold text-xs uppercase tracking-widest dark:hover:bg-neutral-700 transition-all cursor-pointer">
                Reset Filters
              </button>
            </div>
          ) : (
            /* Portfolios Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
              <AnimatePresence>
                {filteredPortfolios.map((portfolio) => {
                  const fullName = portfolio?.personalInfo?.full_name || portfolio?.full_name || "Untitled";
                  const title = portfolio?.personalInfo?.main_title || portfolio?.main_title || "Professional Profile";
                  const templateUsed = portfolio?.templateId || portfolio?.template_id || "template1";
                  const createdAt = portfolio?.created_at || portfolio?.createdAt
                    ? new Date(portfolio.created_at || portfolio.createdAt).toLocaleDateString("en-US", {
                        day: "numeric", month: "short", year: "numeric",
                      })
                    : "Recently";
                  const isPublic = portfolio?.is_public || false;
                  const publicSlug = portfolio?.public_slug || null;
                  const viewCount = portfolio?.view_count || 0;
                  const isToggling = togglingId === (portfolio._id || portfolio.id);

                  return (
                    <motion.div
                      key={portfolio._id || portfolio.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                      className="group flex flex-col h-full bg-white dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 hover:border-zinc-400 dark:hover:border-neutral-600 rounded-3xl p-6 sm:p-8 transition-all shadow-md hover:shadow-xl dark:shadow-xl cursor-pointer relative overflow-hidden"
                      onClick={() => handleCardClick(portfolio)}
                    >
                      {/* Ambient Hover Glow */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-fuchsia-500/5 dark:bg-white/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-full"></div>

                      {/* Header row (Template & Actions) */}
                      <div className="flex justify-between items-start mb-8 relative z-10">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-3 py-1.5 bg-zinc-100 dark:bg-neutral-800 border border-zinc-200 dark:border-neutral-700 text-zinc-700 dark:text-neutral-300 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                            {templateUsed}
                          </span>
                          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-50 dark:bg-neutral-950 border border-zinc-200 dark:border-neutral-800 text-zinc-600 dark:text-neutral-400 rounded-lg text-[10px] font-bold">
                            <Eye className="w-3.5 h-3.5" />
                            {viewCount}
                          </span>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/portfolio-matcher/${portfolio._id || portfolio.id}`);
                            }}
                            title="AI Matcher"
                            className="p-2 rounded-xl text-zinc-400 dark:text-neutral-500 hover:text-fuchsia-600 dark:hover:text-fuchsia-400 hover:bg-zinc-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleEditClick(e, portfolio)}
                            title="Edit"
                            className="p-2 rounded-xl text-zinc-400 dark:text-neutral-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteClick(e, portfolio)}
                            title="Delete"
                            className="p-2 rounded-xl text-zinc-400 dark:text-neutral-500 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Identity Details */}
                      <div className="mb-auto relative z-10">
                        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight line-clamp-1 mb-1">
                          {fullName}
                        </h3>
                        <p className="text-zinc-500 dark:text-neutral-500 text-sm font-medium line-clamp-1 mb-2">
                          {title}
                        </p>
                        <p className="text-[10px] text-zinc-400 dark:text-neutral-600 font-bold uppercase tracking-widest">
                          Created {createdAt}
                        </p>
                      </div>

                      {/* Divider */}
                      <div className="h-px bg-zinc-200 dark:bg-neutral-800 w-full my-6 relative z-10"></div>

                      {/* Footer Configs */}
                      <div className="relative z-10 space-y-4" onClick={(e) => e.stopPropagation()}>
                        
                        {/* Status Toggle & Share */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 px-3 py-2 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-neutral-800 rounded-xl">
                            <div className="flex items-center gap-2">
                              {isPublic ? <Globe className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-zinc-400 dark:text-neutral-500" />}
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${isPublic ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 dark:text-neutral-500'}`}>
                                {isPublic ? 'Public' : 'Private'}
                              </span>
                            </div>
                            
                            <div className="w-px h-4 bg-zinc-200 dark:bg-neutral-800"></div>

                            <button
                              onClick={(e) => handleTogglePublic(e, portfolio)}
                              disabled={isToggling}
                              className="relative w-8 h-4 rounded-full transition-colors duration-300 disabled:opacity-50 cursor-pointer"
                              style={{ background: isPublic ? '#10b981' : '#9ca3af' }}
                            >
                              <div
                                className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all duration-300"
                                style={{ left: isPublic ? '18px' : '2px' }}
                              />
                            </button>
                          </div>

                          <ShareModal url={publicSlug ? `${window.location.origin}/p/${publicSlug}` : null} candidateName={fullName} />
                        </div>

                        {/* Public Link Data */}
                        {isPublic && publicSlug && (
                          <div className="p-3 bg-zinc-50 dark:bg-neutral-950 border border-zinc-200 dark:border-neutral-800 rounded-xl flex items-center justify-between gap-3 group/link">
                            <div className="overflow-hidden">
                              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Live URL</p>
                              <p className="text-zinc-700 dark:text-neutral-300 text-xs font-mono truncate select-all">
                                {window.location.origin}/p/{publicSlug}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => setCustomSlugTarget(portfolio)}
                                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:text-neutral-500 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                title="Customize Slug"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => handleCopyLink(e, portfolio)}
                                className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:text-neutral-500 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                                title="Copy Link"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default MyPortfolios;