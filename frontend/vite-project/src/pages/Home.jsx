import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Navbar from '../components/Navbar';
import { useNavigate } from "react-router-dom";
import CallToAction from '../components/CallToAction';
import HowItWorks from '../components/HowItWorks';
import FeatureGrid from '../components/FeatureGrid';
import HeroDemoSequence from '../components/HeroDemoSequence';
import PricingTable from '../components/PricingTable';
import FaqAccordion from '../components/FaqAccordion';
import Footer from '../components/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Button } from '../components/ui/Button';
import { GlassCard } from '../components/ui/GlassCard';
import { ParallaxScroll, ParallaxTilt, ParallaxBackground, ParallaxMouseItem } from '../components/ui/Parallax';
import { X, Minus, Maximize2, RotateCcw, Sparkles, CheckCircle2, ArrowRight, Code, Cpu, Palette, Smartphone, Zap, ShieldCheck, Flame } from 'lucide-react';

const ROLE_DEMOS = [
  {
    id: 'fullstack',
    title: 'Full-Stack Developer',
    icon: Code,
    accent: 'from-indigo-500 via-purple-500 to-indigo-600',
    activeClass: 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white border-indigo-400/80 shadow-lg shadow-indigo-500/35 ring-1 ring-indigo-400/50',
    color: '#6366f1',
    atsScore: '99.2%',
    layout: 'Bento Grid + Live Projects',
    template: 'Template 1 (Modern Minimalist)',
    techs: ['React 19', 'Node.js', 'TypeScript', 'Supabase', 'Tailwind'],
    previewImg: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'ai',
    title: 'AI / ML Engineer',
    icon: Cpu,
    accent: 'from-cyan-400 via-teal-400 to-blue-500',
    activeClass: 'bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-600 text-white border-cyan-400/80 shadow-lg shadow-cyan-500/35 ring-1 ring-cyan-400/50',
    color: '#06b6d4',
    atsScore: '98.7%',
    layout: 'Terminal Cyberpunk + Case Studies',
    template: 'Template 12 (AI Cyberpunk)',
    techs: ['Python', 'PyTorch', 'Gemini AI', 'FastAPI', 'Docker'],
    previewImg: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'designer',
    title: 'UI/UX Designer',
    icon: Palette,
    accent: 'from-amber-400 via-orange-500 to-rose-500',
    activeClass: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-amber-300/80 shadow-lg shadow-amber-500/35 ring-1 ring-amber-400/50',
    color: '#f59e0b',
    atsScore: '97.9%',
    layout: 'Glassmorphism Gallery + Figma Embeds',
    template: 'Template 4 (Neon Glass)',
    techs: ['Figma', 'Prototyping', 'Design Systems', 'CSS3', 'Framer'],
    previewImg: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'mobile',
    title: 'Mobile Engineer',
    icon: Smartphone,
    accent: 'from-emerald-400 via-teal-400 to-emerald-600',
    activeClass: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white border-emerald-400/80 shadow-lg shadow-emerald-500/35 ring-1 ring-emerald-400/50',
    color: '#10b981',
    atsScore: '98.5%',
    layout: 'App Store Grid + Metric Cards',
    template: 'Template 8 (Clean Executive)',
    techs: ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Firebase'],
    previewImg: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80'
  }
];

/* ---------------- Interactive Hero Window Control Mockup ---------------- */
const HeroWindowMockup = ({ activeRole, navigate }) => {
  const [isClosed, setIsClosed] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  if (isClosed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="relative rounded-3xl border border-rose-500/30 bg-rose-950/20 backdrop-blur-xl p-6 text-center shadow-2xl flex flex-col items-center justify-center min-h-[280px]"
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mb-3">
          <X className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-white mb-1">Preview Window Closed</h4>
        <p className="text-xs text-white/60 mb-5 max-w-xs">You clicked the red close button. Click restore to open the live preview again.</p>
        <button
          onClick={() => setIsClosed(false)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-blue-500/30 hover:opacity-90 transition flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restore Preview
        </button>
      </motion.div>
    );
  }

  // Expanded layout rendered in the same place
  if (isMaximized) {
    return (
      <motion.div
        key="maximized-view"
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: -15 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative z-10 w-full glass-panel bg-black border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >

        {/* Modal Top Control Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-4 sm:px-6 py-3 sm:py-4 bg-white/5 backdrop-blur-md shrink-0 min-w-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsMaximized(false)}
                title="Close Fullscreen Preview"
                className="w-3.5 h-3.5 rounded-full bg-rose-500 hover:bg-rose-600 flex items-center justify-center text-rose-950 font-bold transition hover:scale-110 cursor-pointer"
              >
                <X className="w-2.5 h-2.5" />
              </button>
              <button
                onClick={() => setIsMaximized(false)}
                title="Minimize Modal"
                className="w-3.5 h-3.5 rounded-full bg-amber-500 hover:bg-amber-600 transition hover:scale-110 cursor-pointer"
              />
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/50 shrink-0" />
            </div>
            <div className="h-4 w-px bg-white/10 hidden sm:block shrink-0" />
            {/* Truncated Breadcrumb */}
            <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-white/60 min-w-0">
              <span className="text-white/90 font-medium truncate">{activeRole.title} Preview</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 pl-2">
            <span className="px-2 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-[9px] sm:text-[10px] font-mono font-bold text-blue-300 uppercase tracking-wider truncate max-w-[100px] sm:max-w-[150px]">
              {activeRole.template}
            </span>
            <button
              onClick={() => setIsMaximized(false)}
              className="p-1 sm:p-1.5 hover:bg-white/10 rounded-xl text-white/60 hover:text-white transition cursor-pointer flex items-center gap-1 text-xs font-medium"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body Container */}
        <div className="relative z-10 p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
          {/* Main Hero Showcase Frame */}
          <div className="relative rounded-2xl border border-white/15 bg-black/60 overflow-hidden shadow-2xl group">
            {/* Simulated Desktop Browser Frame Bar */}
            <div className="bg-zinc-900/90 border-b border-white/10 px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between text-xs text-white/50 font-mono">
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white/20" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white/20" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white/20" />
              </div>
              <div className="px-2 py-1 sm:px-4 rounded-lg bg-black/60 border border-white/10 text-[10px] sm:text-[11px] text-white/70 max-w-[150px] sm:max-w-md truncate text-center font-mono mx-2">
                portfolio.io/demo/{activeRole.id}
              </div>
              <div className="text-[9px] sm:text-[10px] text-emerald-400 font-bold flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </div>
            </div>

            {/* Visual Portfolio Banner & Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">
              {/* Image & Overlay Column */}
              <div className="lg:col-span-7 relative min-h-[220px] lg:min-h-full border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden">
                <img
                  src={activeRole.previewImg}
                  alt={activeRole.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent p-5 sm:p-6 flex flex-col justify-end">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/70 border border-white/20 text-[10px] sm:text-xs font-mono text-blue-300 backdrop-blur-md w-fit mb-2">
                    <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-400" />
                    Ultra HD Render
                  </div>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-tight">
                    {activeRole.title}
                  </h3>
                </div>
              </div>

              {/* Stats & Specification Column */}
              <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between bg-zinc-900/60 backdrop-blur-md space-y-5">
                <div>
                  <h4 className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-blue-400 font-bold mb-3">
                    Performance Specs
                  </h4>
                  {/* Fixed overlapping stats block */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-5">
                    <div className="p-2 sm:p-3 rounded-xl bg-white/5 border border-white/10 overflow-hidden">
                      <div className="text-[9px] sm:text-[10px] font-mono text-white/50 uppercase truncate">ATS Score</div>
                      <div className="text-base sm:text-lg font-black text-blue-400 mt-0.5 truncate">{activeRole.atsScore}</div>
                    </div>
                    <div className="p-2 sm:p-3 rounded-xl bg-white/5 border border-white/10 overflow-hidden">
                      <div className="text-[9px] sm:text-[10px] font-mono text-white/50 uppercase truncate">Speed Index</div>
                      <div className="text-base sm:text-lg font-black text-emerald-400 mt-0.5 truncate">99/100</div>
                    </div>
                  </div>

                  <h4 className="text-[10px] sm:text-xs font-mono uppercase tracking-widest text-white/50 font-bold mb-2">
                    Tech Stack Included
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {activeRole.techs.map((t, idx) => (
                      <span key={idx} className="px-2 py-1 sm:px-2.5 rounded-lg bg-white/10 border border-white/15 text-[10px] sm:text-xs font-medium text-white/90">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Feature Highlights - Streamlined Text */}
                <div className="space-y-2 pt-3 border-t border-white/10">
                  <div className="flex items-start gap-2 text-[11px] sm:text-xs text-white/80">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">Instant AI Resume & Bio Parsing</span>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] sm:text-xs text-white/80">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">Recruiter Chatbot & Lead Forms</span>
                  </div>
                  <div className="flex items-start gap-2 text-[11px] sm:text-xs text-white/80">
                    <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-tight">Custom Domain & SSL Setup</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 pt-2 border-t border-white/10">
            <div className="text-[11px] sm:text-xs text-white/60 text-center sm:text-left leading-tight">
              Customize this theme and start building in under 3 minutes.
            </div>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={() => setIsMaximized(false)}
                className="flex-1 sm:flex-none px-4 py-2 sm:py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-[11px] sm:text-xs transition cursor-pointer text-center"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setIsMaximized(false);
                  navigate('/viewtemplates');
                }}
                className="flex-1 sm:flex-none px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 text-white font-bold text-[11px] sm:text-xs shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.01] active:scale-[0.98] transition flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer"
              >
                <span>Use Template</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Standard minimized/initial view
  return (
    <motion.div
      key={activeRole.id}
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="relative rounded-3xl border border-zinc-200 dark:border-white/15 bg-white/90 dark:bg-black backdrop-blur-xl p-6 shadow-2xl overflow-hidden group text-zinc-900 dark:text-white"
    >

      {/* Widget Top Bar Controls */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-4 mb-5">
        <div className="flex items-center gap-2">
          {/* Red (Close / Cross) */}
          <button
            onClick={() => setIsClosed(true)}
            title="Close Window (Cross)"
            className="w-3.5 h-3.5 rounded-full bg-rose-500 hover:bg-rose-600 flex items-center justify-center text-rose-950 opacity-90 hover:opacity-100 hover:scale-110 transition-all shadow-md group/btn cursor-pointer"
          >
            <X className="w-2.5 h-2.5 opacity-0 group-hover/btn:opacity-100 transition-opacity font-bold stroke-[3]" />
          </button>

          {/* Yellow (Minimize) */}
          <button
            onClick={() => setIsMinimized(prev => !prev)}
            title={isMinimized ? "Restore Window Size" : "Minimize Window"}
            className="w-3.5 h-3.5 rounded-full bg-amber-500 hover:bg-amber-600 flex items-center justify-center text-amber-950 opacity-90 hover:opacity-100 hover:scale-110 transition-all shadow-md group/btn cursor-pointer"
          >
            <Minus className="w-2.5 h-2.5 opacity-0 group-hover/btn:opacity-100 transition-opacity font-bold stroke-[3]" />
          </button>

          {/* Green (Maximize / Expand) */}
          <button
            onClick={() => setIsMaximized(true)}
            title="Maximize Fullscreen Preview"
            className="w-3.5 h-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center text-emerald-950 opacity-90 hover:opacity-100 hover:scale-110 transition-all shadow-md group/btn cursor-pointer"
          >
            <Maximize2 className="w-2.5 h-2.5 opacity-0 group-hover/btn:opacity-100 transition-opacity font-bold stroke-[3]" />
          </button>
        </div>

        <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-mono text-blue-600 dark:text-blue-300 font-bold uppercase tracking-wider flex items-center gap-1.5 max-w-[150px] sm:max-w-none truncate">
          {isMinimized && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping shrink-0" />}
          <span className="truncate">{activeRole.template}</span> {isMinimized ? '(Min)' : ''}
        </div>
      </div>

      {/* Collapsible Content Body when Minimized */}
      <AnimatePresence>
        {!isMinimized && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Live Preview Card Content */}
            <div className="relative rounded-2xl overflow-hidden mb-5 border border-zinc-200 dark:border-white/10 bg-zinc-900 dark:bg-black/40 h-44 group-hover:scale-[1.01] transition-transform duration-500">
              <img
                src={activeRole.previewImg}
                alt={activeRole.title}
                className="w-full h-full object-cover opacity-60 mix-blend-luminosity hover:mix-blend-normal transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent p-4 flex flex-col justify-end">
                <div className="text-xs font-mono text-blue-400 font-bold uppercase mb-0.5">Live Mockup</div>
                <h4 className="text-lg font-bold text-white tracking-wide">{activeRole.title} Portfolio</h4>
              </div>
            </div>

            {/* Live AI Metrics Bar */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-5">
              <div className="bg-zinc-100 dark:bg-white/5 p-2 sm:p-3 rounded-xl border border-zinc-200 dark:border-white/5 text-center overflow-hidden">
                <div className="text-[9px] sm:text-[10px] font-mono text-zinc-500 dark:text-white/50 uppercase tracking-widest truncate">ATS Match</div>
                <div className="text-sm sm:text-base font-extrabold text-blue-600 dark:text-blue-400 mt-0.5 truncate">{activeRole.atsScore}</div>
              </div>
              <div className="bg-zinc-100 dark:bg-white/5 p-2 sm:p-3 rounded-xl border border-zinc-200 dark:border-white/5 text-center overflow-hidden">
                <div className="text-[9px] sm:text-[10px] font-mono text-zinc-500 dark:text-white/50 uppercase tracking-widest truncate">Speed</div>
                <div className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">99 / 100</div>
              </div>
              <div className="bg-zinc-100 dark:bg-white/5 p-2 sm:p-3 rounded-xl border border-zinc-200 dark:border-white/5 text-center overflow-hidden">
                <div className="text-[9px] sm:text-[10px] font-mono text-zinc-500 dark:text-white/50 uppercase tracking-widest truncate">SSL</div>
                <div className="text-sm sm:text-base font-extrabold text-violet-600 dark:text-violet-400 mt-0.5 truncate">Auto</div>
              </div>
            </div>

            {/* Tech Pills */}
            <div className="flex flex-wrap gap-1.5">
              {activeRole.techs.map((t, idx) => (
                <span key={idx} className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-[10px] sm:text-[11px] font-medium text-zinc-700 dark:text-white/80">
                  {t}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const heroRef = useRef(null);
  const [activeRole, setActiveRole] = useState(ROLE_DEMOS[0]);
  const [comparisonTab, setComparisonTab] = useState('after');

  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.from(".hero-line", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power3.out"
      })
        .from(".hero-subtext", {
          opacity: 0,
          y: 20,
          duration: 0.6,
        }, "-=0.4")
        .from(".hero-btn", {
          opacity: 0,
          scale: 0.9,
          duration: 0.5,
          stagger: 0.1,
          ease: "back.out(1.7)"
        }, "-=0.2");

    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[var(--neo-bg)] text-[var(--neo-text)] flex flex-col justify-between relative overflow-x-hidden font-sans"
    >
      <div className="noise-overlay" />
      <ParallaxBackground />

      <Navbar />

      {/* Hero Section */}
      <div className="z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 w-full flex-grow flex flex-col justify-center relative" ref={heroRef}>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10 pt-4">

          {/* Left Hero Text Column */}
          <div className="lg:col-span-7">
            <ParallaxScroll speed={-0.06}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-sky-500/10 border border-blue-500/20 backdrop-blur-md mb-6 text-xs font-bold text-blue-400 shadow-sm">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                <Flame className="w-3.5 h-3.5 text-blue-500" />
                <span>The #1 AI Portfolio Generator for Tech Talent</span>
              </div>

              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-7xl font-display font-black tracking-tighter leading-[1.05] mb-6 select-none text-zinc-900 dark:text-white">
                <div className="hero-line overflow-hidden">
                  <span className="inline-block pb-1">Build Portfolios</span>
                </div>
                <div className="hero-line overflow-hidden">
                  <span className="inline-block bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 dark:from-blue-400 dark:via-indigo-400 dark:to-sky-400 bg-clip-text text-transparent pb-1">That Stand Out</span>
                </div>
                <div className="hero-line overflow-hidden">
                  <span className="inline-block pb-1">From The Crowd</span>
                </div>
              </h1>
            </ParallaxScroll>

            <ParallaxScroll speed={-0.03}>
              <p className="hero-subtext text-zinc-600 dark:text-white/80 text-base sm:text-lg md:text-xl max-w-xl leading-relaxed mb-8 font-medium">
                Transform raw resume data &amp; GitHub repos into stunning, production-grade interactive portfolio sites in under 3 minutes.
              </p>
            </ParallaxScroll>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 items-center">
              <Button
                variant="primary"
                onClick={() => navigate('/generate')}
                className="hero-btn group hover:scale-105 transition-transform bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 shadow-xl shadow-blue-500/25 px-8 py-4 text-base font-bold rounded-2xl flex items-center gap-2 text-white"
              >
                <span>Quick Generate from PDF</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>

              <Button
                variant="neo"
                onClick={() => navigate('/viewtemplates')}
                className="hero-btn px-6 py-4 text-sm font-bold rounded-2xl border border-zinc-300 dark:border-white/15 hover:border-blue-500/40 text-zinc-800 dark:text-white bg-white/80 dark:bg-transparent shadow-sm dark:shadow-none"
              >
                Explore 20 Templates
              </Button>
            </div>
          </div>

          {/* Right Interactive Live AI Preview Widget */}
          <div className="lg:col-span-5 relative">
            <ParallaxMouseItem factor={30}>
              <ParallaxTilt maxDegree={14} maxTranslateZ={35}>
                <AnimatePresence mode="wait">
                  <HeroWindowMockup activeRole={ROLE_DEMOS[0]} navigate={navigate} />
                </AnimatePresence>
              </ParallaxTilt>
            </ParallaxMouseItem>
          </div>
        </div>


        {/* Animated Hero Product Demo (Resume Drop -> AI Extraction -> Live Site Assembly) */}
        <div className="mt-24 z-10 max-w-5xl mx-auto">
          <ParallaxScroll speed={0.05}>
            <HeroDemoSequence />
          </ParallaxScroll>
        </div>

        {/* Live Interactive Stats Banner */}
        <div className="mt-20 z-10">
          <ParallaxScroll speed={0.04}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/10 shadow-sm dark:shadow-none backdrop-blur-xl">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-display font-black bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">20+</div>
                <div className="text-xs font-mono font-medium text-zinc-500 dark:text-white/60 mt-1 uppercase tracking-wider">Curated Templates</div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-display font-black bg-gradient-to-r from-indigo-500 to-sky-600 dark:from-indigo-400 dark:to-sky-400 bg-clip-text text-transparent">&lt; 3 Mins</div>
                <div className="text-xs font-mono font-medium text-zinc-500 dark:text-white/60 mt-1 uppercase tracking-wider">Average Setup Time</div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-display font-black bg-gradient-to-r from-blue-500 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">98.9%</div>
                <div className="text-xs font-mono font-medium text-zinc-500 dark:text-white/60 mt-1 uppercase tracking-wider">ATS Resume Match</div>
              </div>
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-display font-black bg-gradient-to-r from-cyan-500 to-emerald-600 dark:from-cyan-400 dark:to-emerald-400 bg-clip-text text-transparent">100%</div>
                <div className="text-xs font-mono font-medium text-zinc-500 dark:text-white/60 mt-1 uppercase tracking-wider">Free &amp; Custom Domain</div>
              </div>
            </div>
          </ParallaxScroll>
        </div>

        {/* Interactive Comparison Section */}
        <div className="mt-28 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-5xl font-display font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-4">
              Why Upgrade Your Portfolio?
            </h2>
            <p className="text-zinc-600 dark:text-white/70 text-sm sm:text-base font-medium">
              Static PDF resumes get buried in recruiter inboxes. Interactive, AI-tailored portfolios grab instant attention.
            </p>

            {/* Comparison Toggle Buttons */}
            <div className="inline-flex p-1.5 rounded-2xl bg-zinc-200/70 dark:bg-black/30 border border-zinc-300 dark:border-white/10 mt-6 backdrop-blur-md">
              <button
                onClick={() => setComparisonTab('before')}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${comparisonTab === 'before'
                  ? 'bg-white dark:bg-slate-800 text-zinc-900 dark:text-slate-300 border border-zinc-200 dark:border-slate-700 shadow-md'
                  : 'text-zinc-600 dark:text-white/50 hover:text-zinc-900 dark:hover:text-white'
                  }`}
              >
                📄 Boring PDF Resume
              </button>
              <button
                onClick={() => setComparisonTab('after')}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${comparisonTab === 'after'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                  : 'text-zinc-600 dark:text-white/50 hover:text-zinc-900 dark:hover:text-white'
                  }`}
              >
                🚀 Portfolio.io Site
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {comparisonTab === 'before' ? (
              <motion.div
                key="before"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto rounded-3xl bg-zinc-100 dark:bg-slate-900/60 border border-zinc-200 dark:border-slate-800 p-8 text-zinc-700 dark:text-slate-300 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-slate-800 flex items-center justify-center font-bold text-zinc-600 dark:text-slate-400">✕</div>
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Traditional PDF / Word Resume</h3>
                    <p className="text-xs text-zinc-500 dark:text-white/70">Low response rate &amp; zero interactive experience</p>
                  </div>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-700 dark:text-slate-300">
                  <li className="flex items-center gap-2">⚠️ Standard black &amp; white text with no visual flair</li>
                  <li className="flex items-center gap-2">⚠️ Cannot demonstrate live code or interactive apps</li>
                  <li className="flex items-center gap-2">⚠️ 75% filtered out by archaic ATS scanners</li>
                  <li className="flex items-center gap-2">⚠️ Hard to update or customize per job application</li>
                </ul>
              </motion.div>
            ) : (
              <motion.div
                key="after"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-sky-50/90 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-sky-950/40 border border-blue-200 dark:border-blue-500/40 p-8 text-zinc-800 dark:text-white shadow-md dark:shadow-none"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center font-bold text-emerald-600 dark:text-emerald-400">✓</div>
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Portfolio.io Interactive Website</h3>
                    <p className="text-xs text-zinc-600 dark:text-white/70">High conversion, live demo embeds &amp; automated AI matching</p>
                  </div>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-zinc-700 dark:text-white/90">
                  <li className="flex items-center gap-2">✨ 20+ responsive themes &amp; live section reordering</li>
                  <li className="flex items-center gap-2">⚡ 99% ATS Optimization with AI Resume tailoring</li>
                  <li className="flex items-center gap-2">🌐 1-Click custom domain hosting &amp; SSL</li>
                  <li className="flex items-center gap-2">🚀 Live GitHub activity integration &amp; project showcases</li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bento Grid Features */}
  
<div className="relative z-10 mt-24 sm:mt-32">
  {/* Ambient background */}
  <div className="pointer-events-none absolute -inset-x-10 top-10 -z-10 h-[75%] rounded-full bg-gradient-to-r from-blue-500/[0.06] via-violet-500/[0.08] to-cyan-500/[0.06] blur-3xl dark:from-blue-500/[0.08] dark:via-violet-500/[0.08] dark:to-cyan-500/[0.05]" />

  <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">

    {/* Main Feature: Intelligent Layouts */}
    <ParallaxScroll speed={0.04} className="md:col-span-2 md:row-span-2">
      <ParallaxTilt maxDegree={5}>
        <GlassCard className="group relative flex h-full min-h-[490px] flex-col justify-between overflow-hidden border border-zinc-200/80 bg-white/80 p-4 shadow-xl shadow-zinc-950/[0.03] transition-all duration-500 hover:border-blue-300/80 hover:shadow-2xl hover:shadow-blue-950/[0.06] dark:border-white/[0.09] dark:bg-[#101116]/90 dark:shadow-black/20 dark:hover:border-blue-400/30 sm:min-h-[520px] sm:rounded-[30px] sm:p-7 lg:p-8">

          {/* Decorative effects */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/[0.10] blur-[90px] transition-all duration-700 group-hover:bg-blue-500/[0.17] dark:bg-blue-500/[0.12]" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-violet-500/[0.08] blur-[90px] dark:bg-violet-500/[0.10]" />

          {/* Top heading */}
          <div className="relative mb-6 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                Intelligent Layouts
              </h3>

              <p className="mt-2 max-w-md text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">
                From raw experience to a polished portfolio. Organize your
                story around what matters most.
              </p>
            </div>

            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-600 shadow-sm dark:border-blue-400/20 dark:from-blue-500/15 dark:to-indigo-500/10 dark:text-blue-300 sm:flex">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="3" />
                <path d="M3 9h18M8 14h3m-3 3h7" />
                <circle cx="16.5" cy="14" r="1.5" />
              </svg>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="relative mb-7 overflow-hidden rounded-[22px] border border-zinc-200 bg-zinc-50/90 shadow-lg shadow-zinc-900/[0.04] transition-all duration-500 group-hover:border-blue-200 dark:border-white/[0.09] dark:bg-[#0b0c11] dark:shadow-black/20 dark:group-hover:border-blue-400/20 sm:rounded-[26px]">

            {/* Window toolbar */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 bg-white/80 px-4 py-3 dark:border-white/[0.07] dark:bg-white/[0.025] sm:px-5">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400/80" />
                <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-100/80 px-3 py-1.5 dark:border-white/[0.07] dark:bg-white/[0.04]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-3 w-3 text-zinc-500"
                  aria-hidden="true"
                >
                  <rect x="5" y="10" width="14" height="10" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                  portfolio.preview
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Preview
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1.05fr_0.95fr] sm:gap-5 sm:p-5">

              {/* Profile preview */}
              <div className="flex min-w-0 flex-col rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025] sm:p-5">
                <div className="mb-5 flex items-center gap-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-sm font-black text-white shadow-md shadow-indigo-600/20">
                    P
                    <div className="absolute -bottom-2 -right-2 h-6 w-6 rounded-full bg-cyan-300/50 blur-md" />
                  </div>

                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold text-zinc-900 dark:text-white">
                      Your Portfolio
                    </div>
                    <div className="mt-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                      Developer · Creator · Builder
                    </div>
                  </div>
                </div>

                <div className="mb-2 h-2 w-4/5 rounded-full bg-zinc-200 dark:bg-white/[0.12]" />
                <div className="mb-4 h-2 w-3/5 rounded-full bg-zinc-100 dark:bg-white/[0.06]" />

                <div className="mb-4 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/90 via-indigo-50/60 to-white p-3 dark:border-blue-400/[0.13] dark:from-blue-500/[0.10] dark:via-indigo-500/[0.06] dark:to-white/[0.015]">
                  <div className="mb-2 flex items-center gap-2">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    >
                      <path d="M12 4v16M4 12h16" />
                    </svg>
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-blue-700 dark:text-blue-300">
                      Featured section
                    </span>
                  </div>
                  <div className="mb-2 h-1.5 w-full rounded-full bg-blue-200/80 dark:bg-blue-300/15" />
                  <div className="h-1.5 w-4/5 rounded-full bg-blue-100 dark:bg-blue-300/10" />
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-white/[0.06] dark:bg-white/[0.025]">
                    <div className="mb-2 flex h-5 w-5 items-center justify-center rounded-md bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3 w-3"
                        aria-hidden="true"
                      >
                        <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16" />
                      </svg>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200">
                      Projects
                    </div>
                    <div className="mt-1 text-[9px] text-zinc-500">
                      Work &amp; impact
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-white/[0.06] dark:bg-white/[0.025]">
                    <div className="mb-2 flex h-5 w-5 items-center justify-center rounded-md bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3 w-3"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="8" r="4" />
                        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                      </svg>
                    </div>
                    <div className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200">
                      About me
                    </div>
                    <div className="mt-1 text-[9px] text-zinc-500">
                      Skills &amp; story
                    </div>
                  </div>
                </div>
              </div>

              {/* Layout insights */}
              <div className="flex min-w-0 flex-col rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025] sm:p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-700 dark:text-zinc-300">
                    Layout insights
                  </span>
                  <span className="rounded-md bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                    Personalized
                  </span>
                </div>

                {[
                  {
                    label: 'Content structure',
                    value: 'Organized',
                    width: '92%',
                    color: 'bg-blue-500',
                  },
                  {
                    label: 'Visual hierarchy',
                    value: 'Balanced',
                    width: '82%',
                    color: 'bg-indigo-500',
                  },
                  {
                    label: 'Responsive layout',
                    value: 'Optimized',
                    width: '96%',
                    color: 'bg-violet-500',
                  },
                ].map((item) => (
                  <div key={item.label} className="mb-5 last:mb-0">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
                        {item.label}
                      </span>
                      <span className="text-[9px] font-bold text-zinc-800 dark:text-zinc-300">
                        {item.value}
                      </span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-700 group-hover:w-full`}
                        style={{ width: item.width }}
                      />
                    </div>
                  </div>
                ))}

                <div className="mt-auto pt-5">
                  <div className="rounded-xl border border-dashed border-zinc-200 p-3 dark:border-white/[0.10]">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200">
                          Layout organized
                        </div>
                        <div className="mt-0.5 text-[9px] text-zinc-500">
                          Ready for your content
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature footer */}
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">
                  Smart by design
                </span>
              </div>

              <p className="mt-2 text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">
                Bring your projects, skills, and experience together in a
                layout that feels uniquely yours.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-zinc-200 bg-white/80 px-3 py-2 dark:border-white/[0.08] dark:bg-white/[0.035] sm:self-auto">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
              <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300">
                Built around you
              </span>
            </div>
          </div>
        </GlassCard>
      </ParallaxTilt>
    </ParallaxScroll>

    {/* Feature Card 2: Performance */}
    <ParallaxScroll speed={-0.035}>
      <ParallaxTilt maxDegree={5}>
        <GlassCard className="group relative flex h-full min-h-[235px] flex-col justify-between overflow-hidden border border-zinc-200/80 bg-white/80 p-6 shadow-lg shadow-zinc-950/[0.02] transition-all duration-500 hover:-translate-y-1 hover:border-amber-300/70 hover:shadow-xl hover:shadow-amber-950/[0.05] dark:border-white/[0.09] dark:bg-[#101116]/90 dark:hover:border-amber-400/25 sm:rounded-[28px] sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-400/[0.10] blur-3xl transition-all duration-500 group-hover:bg-amber-400/[0.18] dark:bg-amber-500/[0.08]" />

          <div className="relative">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50 to-orange-100 text-amber-600 shadow-sm transition-transform duration-500 group-hover:scale-105 dark:border-amber-400/20 dark:from-amber-500/15 dark:to-orange-500/10 dark:text-amber-300">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z" />
                </svg>
              </div>

              <span className="rounded-lg border border-amber-200/70 bg-amber-50/80 px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:border-amber-400/15 dark:bg-amber-500/[0.07] dark:text-amber-300">
                Performance
              </span>
            </div>

            <h3 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Lightning Fast
            </h3>

            <p className="mt-2 text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">
              A smooth browsing experience that helps visitors focus on
              your work, not on waiting for pages to load.
            </p>
          </div>

          {/* Performance preview */}
          <div className="relative mt-7 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4 dark:border-white/[0.07] dark:bg-white/[0.025]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                Page experience
              </span>

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 text-emerald-500"
                aria-hidden="true"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>

            <div className="space-y-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/[0.07]">
                <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-700 group-hover:w-[96%]" />
              </div>
              <div className="h-2 w-[72%] rounded-full bg-zinc-200/80 dark:bg-white/[0.05]" />
            </div>
          </div>
        </GlassCard>
      </ParallaxTilt>
    </ParallaxScroll>

    {/* Feature Card 3: Custom Domains */}
    <ParallaxScroll speed={0.035}>
      <ParallaxTilt maxDegree={5}>
        <GlassCard className="group relative flex h-full min-h-[235px] flex-col justify-between overflow-hidden border border-blue-200/70 bg-gradient-to-br from-blue-50/80 via-white/90 to-violet-50/70 p-6 shadow-lg shadow-blue-950/[0.03] transition-all duration-500 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-950/[0.07] dark:border-blue-400/[0.15] dark:from-blue-500/[0.07] dark:via-[#101116] dark:to-violet-500/[0.06] dark:hover:border-blue-400/30 sm:rounded-[28px] sm:p-7">
          <div className="pointer-events-none absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-blue-400/[0.13] blur-3xl transition-all duration-500 group-hover:bg-blue-400/[0.22] dark:bg-blue-500/[0.12]" />

          <div className="relative">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-200/80 bg-white/90 text-blue-600 shadow-sm transition-transform duration-500 group-hover:scale-105 dark:border-blue-400/20 dark:bg-blue-500/[0.10] dark:text-blue-300">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
                </svg>
              </div>

              <span className="rounded-lg border border-blue-200/80 bg-white/80 px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/[0.08] dark:text-blue-300">
                Your identity
              </span>
            </div>

            <h3 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Your Own Domain
            </h3>

            <p className="mt-2 text-xs leading-6 text-zinc-600 dark:text-zinc-400 sm:text-sm">
              Build a memorable professional presence with a personal
              web address you can share anywhere.
            </p>
          </div>

          {/* Domain preview */}
          <div className="relative mt-7 flex items-center gap-3 rounded-2xl border border-blue-200/70 bg-white/80 p-3.5 shadow-sm shadow-blue-950/[0.02] dark:border-blue-400/[0.13] dark:bg-white/[0.035]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-zinc-800 dark:text-zinc-200">
                yourname.dev
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-3 w-3"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
                Professional presence
              </div>
            </div>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-500"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </div>
        </GlassCard>
      </ParallaxTilt>
    </ParallaxScroll>

  </div>
</div>

      </div>

      <div className="z-10 w-full">
        <ParallaxScroll speed={0.08}>
          <FeatureGrid />
        </ParallaxScroll>

        {/* Pricing Table */}
        <PricingTable />

        <ParallaxScroll speed={-0.08}>
          <HowItWorks />
        </ParallaxScroll>

        {/* FAQ Accordion */}
        <FaqAccordion />

        <CallToAction />
      </div>

      {/* Footer */}
      <Footer />
    </motion.div>
  );
};

export default Home;