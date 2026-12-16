
import React from 'react';
import { motion } from 'framer-motion';
import {
  UserRound,
  Palette,
  Rocket,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { GlassCard } from './ui/GlassCard';

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      title: 'Build Your Profile',
      description:
        'Add your bio, experience, projects, tech stack, and social links. Bring your professional story together in one place.',
      icon: UserRound,
      highlights: ['Personal details', 'Projects & skills'],
      accent: 'from-blue-500 to-cyan-400',
      glow: 'bg-blue-500/15',
    },
    {
      number: '02',
      title: 'Make It Yours',
      description:
        'Choose a design that matches your style. Explore modern layouts and create a portfolio that feels uniquely yours.',
      icon: Palette,
      highlights: ['Modern templates', 'Personalized design'],
      accent: 'from-violet-500 to-fuchsia-400',
      glow: 'bg-violet-500/15',
    },
    {
      number: '03',
      title: 'Launch & Share',
      description:
        'Publish your portfolio and share your professional presence with recruiters, clients, and your network.',
      icon: Rocket,
      highlights: ['Publish your site', 'Share with anyone'],
      accent: 'from-emerald-500 to-teal-400',
      glow: 'bg-emerald-500/15',
    },
  ];

  return (
    <section
      id="how-it-works"
      className="relative isolate overflow-hidden px-4 py-20 sm:px-6 sm:py-24 lg:py-32"
    >
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/[0.07] blur-[110px]" />
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-violet-500/[0.06] blur-[100px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--neo-text)]/10 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/[0.07] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simple by design</span>
            </div>

            <h2 className="text-3xl font-black leading-[1.12] tracking-tight text-[var(--neo-text)] sm:text-4xl md:text-5xl lg:text-6xl">
              From idea to
              <span className="mt-1 block bg-gradient-to-r from-blue-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                online in 3 steps.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--neo-text)]/65 sm:text-base">
              Your work deserves to be seen. Create a polished professional
              portfolio without the complexity of building one from scratch.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-[var(--neo-text)]/10 bg-[var(--neo-text)]/[0.03] px-4 py-3 md:self-auto">
            <div className="flex -space-x-2">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--neo-bg)] bg-gradient-to-br ${step.accent} text-white`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                );
              })}
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--neo-text)]">
                3 simple steps
              </p>
              <p className="text-xs text-[var(--neo-text)]/55">
                Your next chapter starts here
              </p>
            </div>
          </div>
        </motion.div>

        {/* Steps */}
        <div className="relative grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 lg:gap-8">
          {/* Animated connector */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-[38px] hidden h-px bg-gradient-to-r from-blue-500/30 via-violet-500/40 to-emerald-500/30 md:block"
          >
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.3 }}
              className="h-full origin-left bg-gradient-to-r from-blue-400 via-violet-400 to-emerald-400"
            />
          </div>

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.14,
                  ease: 'easeOut',
                }}
                className="group relative"
              >
                <GlassCard
                  className="relative h-full overflow-hidden rounded-3xl border border-[var(--neo-text)]/10 bg-white/[0.035] p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-[var(--neo-text)]/20 hover:shadow-xl hover:shadow-black/[0.05] sm:p-8 lg:p-9"
                >
                  {/* Hover glow */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full ${step.glow} opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-100`}
                  />

                  {/* Card top row */}
                  <div className="relative mb-9 flex items-center justify-between">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${step.accent} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </div>

                    <span className="text-5xl font-black tracking-tighter text-[var(--neo-text)]/[0.09] transition-colors duration-300 group-hover:text-[var(--neo-text)]/20 sm:text-6xl">
                      {step.number}
                    </span>
                  </div>

                  {/* Card content */}
                  <div className="relative">
                    <h3 className="mb-3 text-xl font-bold tracking-tight text-[var(--neo-text)] sm:text-2xl">
                      {step.title}
                    </h3>

                    <p className="min-h-[84px] text-sm leading-7 text-[var(--neo-text)]/65 sm:text-[15px]">
                      {step.description}
                    </p>

                    <div className="my-6 h-px w-full bg-gradient-to-r from-[var(--neo-text)]/15 via-[var(--neo-text)]/5 to-transparent" />

                    <div className="flex flex-col gap-3">
                      {step.highlights.map((highlight) => (
                        <div
                          key={highlight}
                          className="flex items-center gap-2.5 text-sm font-medium text-[var(--neo-text)]/75"
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              index === 0
                                ? 'text-blue-500'
                                : index === 1
                                  ? 'text-violet-500'
                                  : 'text-emerald-500'
                            }`}
                          />
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom accent */}
                  <div
                    aria-hidden="true"
                    className={`absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r ${step.accent} transition-all duration-500 group-hover:w-full`}
                  />
                </GlassCard>

                {/* Between-card arrow */}
                {index < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-[26px] left-1/2 z-20 flex h-7 w-7 -translate-x-1/2 rotate-90 items-center justify-center rounded-full border border-[var(--neo-text)]/10 bg-[var(--neo-bg)] text-[var(--neo-text)]/50 md:-right-[27px] md:-top-0 md:bottom-auto md:left-auto md:translate-x-0 md:rotate-0"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-xs font-medium text-[var(--neo-text)]/50 sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-blue-500" />
          <span>Less time designing. More time showing what you can do.</span>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
