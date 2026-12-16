import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search, Layers, Briefcase, FileCheck, LayoutDashboard, Compass } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const quickLinks = [
    { label: 'My Portfolios', path: '/my-portfolios', icon: LayoutDashboard, desc: 'Manage your live portfolios' },
    { label: 'Explore Templates', path: '/viewtemplates', icon: Layers, desc: 'Choose from 20+ designs' },
    { label: 'Career Tools', path: '/career-tools', icon: Briefcase, desc: 'AI Cover Letter & Interview' },
    { label: 'ATS Checker', path: '/ats-checker', icon: FileCheck, desc: 'Optimize your resume score' },
  ];

  const filteredLinks = quickLinks.filter(link =>
    link.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    link.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] flex flex-col justify-between relative overflow-hidden font-sans selection:bg-fuchsia-500/30">
      
      {/* Grid Background */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]"></div>
      
      {/* Subtle Atmospheric Lighting */}
      <motion.div
        animate={{ opacity: [0.3, 0.5, 0.3], scale: [1, 1.1, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-fuchsia-500/10 dark:bg-fuchsia-900/10 rounded-full blur-[120px] pointer-events-none z-0"
      />

      <div className="relative z-20">
        <Navbar />
      </div>

      <div className="z-10 max-w-4xl mx-auto px-4 py-12 text-center flex flex-col items-center justify-center my-auto w-full relative">
        
        {/* Main Glass Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-full bg-white/80 dark:bg-neutral-950/60 border border-zinc-200 dark:border-neutral-800/80 relative overflow-hidden backdrop-blur-2xl shadow-2xl rounded-3xl p-8 sm:p-12 text-zinc-900 dark:text-white"
        >
          {/* Inner ambient glow line */}
          <div className="absolute top-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-fuchsia-500/50 to-transparent"></div>

          {/* Top Brand Badge */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-100 dark:bg-neutral-900 border border-zinc-200 dark:border-neutral-800 text-xs font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-neutral-400 mb-8"
          >
            <Compass className="w-3.5 h-3.5 text-fuchsia-500" />
            Uncharted Territory
          </motion.div>

          {/* 404 Header */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 100, delay: 0.1 }}
            className="relative mb-6"
          >
            <h1 className="text-8xl sm:text-[10rem] font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-800 via-zinc-600 to-zinc-400 dark:from-white dark:via-neutral-200 dark:to-neutral-800 leading-none select-none drop-shadow-sm">
              404
            </h1>
          </motion.div>

          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-4 tracking-tight">
            Lost in Digital Space
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-neutral-400 max-w-lg mx-auto mb-10 leading-relaxed">
            The coordinates you entered don't match any known sectors. The page may have been relocated or no longer exists.
          </p>

          {/* Interactive Search */}
          <div className="max-w-md mx-auto mb-10 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-zinc-400 dark:text-neutral-500 absolute left-4 pointer-events-none" />
              <input
                type="text"
                placeholder="Where do you want to go?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-zinc-50 dark:bg-black/50 border border-zinc-200 dark:border-neutral-800 focus:border-zinc-400 dark:focus:border-neutral-600 focus:ring-1 focus:ring-zinc-400 dark:focus:ring-neutral-600 rounded-2xl text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-neutral-600 outline-none transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Popular Destinations Grid */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto mb-10 text-left"
          >
            {filteredLinks.length > 0 ? (
              filteredLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <motion.div variants={itemVariants} key={link.path}>
                    <Link
                      to={link.path}
                      className="p-4 rounded-2xl bg-white dark:bg-neutral-900/30 hover:bg-zinc-50 dark:hover:bg-neutral-800/50 border border-zinc-200 dark:border-neutral-800 hover:border-zinc-300 dark:hover:border-neutral-700 transition-all group flex items-start gap-4 shadow-sm"
                    >
                      <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-black border border-zinc-200 dark:border-neutral-800 text-zinc-600 dark:text-neutral-400 group-hover:text-fuchsia-500 dark:group-hover:text-fuchsia-400 group-hover:border-fuchsia-500/30 transition-colors shadow-inner">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-zinc-800 dark:text-neutral-200 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                          {link.label}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-neutral-500 mt-0.5">{link.desc}</div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })
            ) : (
              <div className="col-span-2 text-center py-6 text-zinc-500 dark:text-neutral-500 text-sm">
                No matching destinations found.
              </div>
            )}
          </motion.div>

          {/* Bottom Action Controls */}
          <div className="flex flex-wrap gap-4 items-center justify-center pt-8 border-t border-zinc-200 dark:border-neutral-800/80">
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl bg-transparent hover:bg-zinc-100 dark:hover:bg-neutral-900 border border-zinc-300 dark:border-neutral-700 text-zinc-700 dark:text-neutral-300 font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>

            <button
              onClick={() => navigate('/home')}
              className="px-6 py-3 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-black font-black text-xs uppercase tracking-[0.15em] hover:bg-zinc-800 dark:hover:bg-neutral-200 transition-all flex items-center gap-2 shadow-lg"
            >
              <Home className="w-4 h-4" />
              Return Home
            </button>
          </div>
        </motion.div>
      </div>

      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}