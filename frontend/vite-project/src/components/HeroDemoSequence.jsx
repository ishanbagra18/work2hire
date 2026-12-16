import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Cpu,
  Layers,
} from 'lucide-react';

const STEPS = [
  { id: 0, title: 'Resume Upload', subtitle: 'Drag & drop PDF resume' },
  { id: 1, title: 'AI Extraction', subtitle: 'Scanning skills & projects' },
  { id: 2, title: 'Field Auto-Fill', subtitle: 'Populating template data' },
  { id: 3, title: 'Live Portfolio', subtitle: 'Deploys to global edge' },
];

const panelStyle =
  'rounded-2xl border border-zinc-200 bg-white dark:border-[#30394b] dark:bg-[#141925]';

const itemStyle =
  'rounded-xl border border-zinc-200 bg-zinc-50 dark:border-[#343d50] dark:bg-[#1b2231]';

export default function HeroDemoSequence() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % STEPS.length);
    }, 3800);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToStep = (step) => {
    setIsAutoPlaying(false);
    setCurrentStep(step);
  };

  const nextStep = () => {
    setIsAutoPlaying(false);
    setCurrentStep((prev) => (prev + 1) % STEPS.length);
  };

  const animationProps = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -12 },
    transition: { duration: 0.3, ease: 'easeOut' },
  };

  return (
    <section className="relative isolate w-full overflow-hidden rounded-3xl border border-zinc-200 bg-white p-5 shadow-xl transition-colors duration-300 dark:border-[#30394b] dark:bg-[#0e121b] sm:p-8">
      {/* Subtle ambient accents: no blur filters or backdrop effects */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-blue-500/[0.045] dark:bg-blue-500/[0.07]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-48 w-48 rounded-full bg-indigo-500/[0.04] dark:bg-indigo-500/[0.06]"
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 border-b border-zinc-200 pb-5 dark:border-[#30394b] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-400">
              <Sparkles className="h-4 w-4" />
              <span>Live Product Workflow Demo</span>
              <span className="relative ml-1 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
            </div>

            <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              How Resume to Portfolio Happens
            </h3>

            <p className="mt-1 text-sm text-zinc-600 dark:text-[#aab5c8]">
              From your resume to a polished personal portfolio.
            </p>
          </div>

          <button
            type="button"
            onClick={nextStep}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 transition-colors hover:border-blue-400 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-[#3a465b] dark:bg-[#1b2231] dark:text-white dark:hover:border-blue-500 dark:hover:bg-[#252f42] sm:self-center"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Next Step
          </button>
        </div>

        {/* Step navigation */}
        <div className="mb-8 grid grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            const isPassed = currentStep > step.id;

            return (
              <button
                type="button"
                key={step.id}
                onClick={() => goToStep(step.id)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Go to step ${step.id + 1}: ${step.title}`}
                className="group min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0e121b]"
              >
                <div
                  className={`h-1.5 rounded-full transition-colors duration-300 ${
                    isActive
                      ? 'bg-blue-600 dark:bg-blue-400'
                      : isPassed
                        ? 'bg-indigo-500 dark:bg-indigo-400'
                        : 'bg-zinc-200 group-hover:bg-zinc-300 dark:bg-[#30394b] dark:group-hover:bg-[#46536b]'
                  }`}
                />

                <div className="mt-2 hidden min-w-0 sm:block">
                  <p
                    className={`truncate text-[11px] font-bold ${
                      isActive
                        ? 'text-blue-700 dark:text-blue-400'
                        : 'text-zinc-700 dark:text-[#c3cddd]'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-zinc-500 dark:text-[#93a0b5]">
                    {step.subtitle}
                  </p>
                </div>

                <p className="mt-2 text-[10px] font-bold text-zinc-600 dark:text-[#aab5c8] sm:hidden">
                  {step.id + 1}. {step.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Animated workflow stage */}
        <div className="relative flex min-h-[300px] items-center justify-center sm:min-h-[320px]">
          <AnimatePresence mode="wait">
            {/* STEP 0: RESUME UPLOAD */}
            {currentStep === 0 && (
              <motion.div
                key="step0"
                {...animationProps}
                className="w-full rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50 p-6 text-center dark:border-blue-500/50 dark:bg-[#141e30] sm:p-9"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="mx-auto mb-5 flex h-20 w-16 flex-col items-center justify-center rounded-xl border border-blue-300 bg-white shadow-md shadow-blue-900/5 dark:border-blue-500/50 dark:bg-[#202d43]"
                >
                  <FileText className="mb-1 h-8 w-8 text-blue-600 dark:text-blue-400" />
                  <span className="font-mono text-[10px] font-bold text-blue-700 dark:text-blue-300">
                    PDF
                  </span>
                </motion.div>

                <h4 className="text-lg font-bold text-zinc-950 dark:text-white">
                  Drop Your Resume Here
                </h4>

                <p className="mx-auto mb-5 mt-2 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-[#b2bfd2]">
                  Supports PDF, DOCX, or direct LinkedIn profile import.
                </p>

                <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-blue-700 bg-blue-600 px-4 py-3 text-left text-xs font-bold text-white shadow-sm dark:border-blue-500 dark:bg-blue-600">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">Resume_Ishan_Bagra.pdf</span>
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                </div>

                <p className="mt-4 text-[11px] font-medium text-zinc-500 dark:text-[#9eacc1]">
                  Resume uploaded successfully
                </p>
              </motion.div>
            )}

            {/* STEP 1: AI EXTRACTION */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                {...animationProps}
                className={`relative w-full overflow-hidden p-5 sm:p-6 ${panelStyle}`}
              >
                <motion.div
                  aria-hidden="true"
                  animate={{ y: [0, 230, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="pointer-events-none absolute left-0 right-0 top-0 z-10 h-px bg-cyan-400"
                />

                <div className="mb-5 flex flex-col gap-3 border-b border-zinc-200 pb-4 dark:border-[#30394b] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700 dark:text-cyan-300 sm:text-sm">
                    <Cpu className="h-4 w-4 shrink-0" />
                    <span>AI Parsing Resume Data...</span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-800 dark:border-emerald-500/40 dark:bg-[#142a25] dark:text-emerald-300 sm:self-auto">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Parsing 94%
                  </span>
                </div>

                <div className="space-y-3">
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className={`flex flex-wrap items-center justify-between gap-2 p-4 text-sm ${itemStyle}`}
                  >
                    <span className="text-zinc-600 dark:text-[#b2bfd2]">
                      Candidate Name
                    </span>
                    <span className="font-bold text-zinc-950 dark:text-white">
                      Ishan Bagra
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`flex flex-wrap items-center justify-between gap-3 p-4 text-sm ${itemStyle}`}
                  >
                    <span className="text-zinc-600 dark:text-[#b2bfd2]">
                      Skills Extracted
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {[
                        { name: 'React', style: 'indigo' },
                        { name: 'Node.js', style: 'blue' },
                        { name: 'Python', style: 'cyan' },
                      ].map((skill) => (
                        <span
                          key={skill.name}
                          className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold ${
                            skill.style === 'indigo'
                              ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/40 dark:bg-[#252343] dark:text-indigo-300'
                              : skill.style === 'blue'
                                ? 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-[#1d2c46] dark:text-blue-300'
                                : 'border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-500/40 dark:bg-[#153039] dark:text-cyan-300'
                          }`}
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`flex flex-wrap items-center justify-between gap-2 p-4 text-sm ${itemStyle}`}
                  >
                    <span className="text-zinc-600 dark:text-[#b2bfd2]">
                      Projects Identified
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      4 Full-Stack Repos
                    </span>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {/* STEP 2: FIELD AUTO-FILL */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                {...animationProps}
                className={`w-full space-y-5 p-5 sm:p-6 ${panelStyle}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-[#30394b]">
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-blue-300">
                    <Layers className="h-4 w-4" />
                    Auto-Filling Template
                  </div>

                  <span className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-[10px] font-bold text-blue-800 dark:border-blue-500/40 dark:bg-[#1d2c46] dark:text-blue-300">
                    TEMPLATE 01
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div className={`p-4 ${itemStyle}`}>
                    <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#a0aec2]">
                      Headline
                    </p>

                    <div className="flex items-start gap-2 font-bold text-zinc-950 dark:text-white">
                      <span>Full-Stack &amp; AI Engineer</span>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>

                  <div className={`p-4 ${itemStyle}`}>
                    <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-[#a0aec2]">
                      Section Order
                    </p>

                    <div className="flex items-start gap-2 font-bold text-blue-700 dark:text-blue-300">
                      <span>About → Projects → Experience</span>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm dark:border-indigo-500/40 dark:bg-[#211e3a]">
                  <div>
                    <p className="font-bold text-indigo-900 dark:text-indigo-200">
                      AI Job Match Score
                    </p>
                    <p className="mt-1 text-xs text-indigo-800 dark:text-[#c4c0f5]">
                      99.4% match score
                    </p>
                  </div>

                  <Sparkles className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                </div>
              </motion.div>
            )}

            {/* STEP 3: LIVE PORTFOLIO */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                {...animationProps}
                className="relative w-full overflow-hidden rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-center dark:border-emerald-500/40 dark:bg-[#13251f] sm:p-8"
              >
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 dark:border-emerald-500/40 dark:bg-[#1b3028] dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Portfolio Live &amp; Published!
                </div>

                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-300 bg-white dark:border-emerald-500/40 dark:bg-[#1b3028]">
                  <Layers className="h-8 w-8 text-emerald-700 dark:text-emerald-300" />
                </div>

                <h4 className="text-xl font-bold text-zinc-950 dark:text-white sm:text-2xl">
                  Ishan Bagra — Portfolio
                </h4>

                <p className="mx-auto mb-6 mt-2 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-[#b2c2bc]">
                  Deployed with SSL, a dark theme customizer, and an ATS resume optimizer.
                </p>

                <div className="inline-flex max-w-full items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-xs font-bold text-blue-700 dark:border-[#3b4659] dark:bg-[#1b2231] dark:text-blue-300">
                  <span className="truncate font-mono">
                    portfolio.io/p/ishan-bagra
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  All systems operational
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom status bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-[#30394b]">
          <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-[#aab5c8]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>
              Step {currentStep + 1} of {STEPS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              setCurrentStep(0);
              setIsAutoPlaying(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-[#c3cddd] dark:hover:bg-[#1b2231] dark:hover:text-blue-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Restart demo
          </button>
        </div>
      </div>
    </section>
  );
}
