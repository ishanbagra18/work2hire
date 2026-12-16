
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ArrowRight,
  Loader2,
  Sparkles,
  Zap,
  Globe2,
  Palette,
  ShieldCheck,
  FileCheck2,
  Code2,
  LayoutTemplate,
  Crown,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    subtitle: 'A great place to start building your presence.',
    price: '0',
    period: 'forever',
    description: 'Free forever. No credit card required.',
    buttonText: 'Start building for free',
    icon: LayoutTemplate,
    popular: false,
    features: [
      'Up to 3 active portfolios',
      'Standard templates (1–6)',
      'Theme customization & section ordering',
      'Portfolio subdomain publishing',
      'Basic ATS resume score check',
      '"Built with Portfolio.io" badge',
    ],
  },
  {
    id: 'pro',
    name: 'Pro Developer',
    subtitle: 'Everything you need to stand out and get noticed.',
    price: '12',
    period: 'month',
    description: 'Billed monthly. Cancel according to your plan terms.',
    buttonText: 'Upgrade to Pro',
    icon: Crown,
    popular: true,
    features: [
      'Unlimited active portfolios',
      'All 20+ premium & AI templates',
      'Custom domain connection + SSL',
      'Remove Portfolio.io branding',
      'Unlimited AI resume tailoring & ATS scanner',
      'Export portfolio to PDF & React code',
      'Global CDN & stated uptime offering',
    ],
  },
];

const proHighlights = [
  {
    icon: Palette,
    title: 'Premium templates',
    description: 'Create a portfolio that feels like you.',
  },
  {
    icon: FileCheck2,
    title: 'Career tools',
    description: 'Make your resume more relevant.',
  },
  {
    icon: Code2,
    title: 'Export your code',
    description: 'Take your portfolio further.',
  },
];

function FeatureItem({ children, pro = false }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          pro
            ? 'bg-blue-500/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-300'
            : 'bg-zinc-100 text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300'
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
      <span className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
        {children}
      </span>
    </li>
  );
}

function PricingCard({ plan, onUpgrade, loading }) {
  const isPro = plan.popular;
  const PlanIcon = plan.icon;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`relative flex h-full flex-col overflow-hidden rounded-[28px] border p-6 shadow-sm transition-shadow duration-300 sm:p-8 lg:p-9 ${
        isPro
          ? 'border-blue-500/50 bg-white shadow-xl shadow-blue-500/[0.08] dark:border-blue-400/40 dark:bg-[#0d1220] dark:shadow-blue-500/[0.08]'
          : 'border-zinc-200/90 bg-white dark:border-white/10 dark:bg-[#101114]'
      }`}
    >
      {isPro && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-[85px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-indigo-500/[0.08] blur-[75px]"
          />
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400" />

          <div className="absolute right-5 top-5 sm:right-7 sm:top-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300 sm:text-xs">
              <Sparkles className="h-3 w-3" />
              Popular
            </span>
          </div>
        </>
      )}

      <div className="relative flex flex-1 flex-col">
        {/* Plan heading */}
        <div className="mb-7 flex items-center gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
              isPro
                ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20'
                : 'border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200'
            }`}
          >
            <PlanIcon className="h-5 w-5" />
          </div>

          <div className={isPro ? 'pr-20 sm:pr-24' : ''}>
            <h3 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              {plan.name}
            </h3>
            <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
              {isPro ? 'For ambitious builders' : 'For getting started'}
            </p>
          </div>
        </div>

        <p className="mb-7 max-w-sm text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {plan.subtitle}
        </p>

        {/* Price */}
        <div className="mb-2 flex min-h-[76px] items-baseline gap-2">
          <span className="text-5xl font-black tracking-[-0.06em] text-zinc-950 dark:text-white sm:text-6xl">
            ${plan.price}
          </span>
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            / {plan.period}
          </span>
        </div>

        <p className="mb-7 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
          {plan.description}
        </p>

        {/* CTA */}
        {isPro ? (
          <button
            type="button"
            onClick={onUpgrade}
            disabled={loading}
            className="group mb-8 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-[length:200%_100%] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:bg-right hover:shadow-xl hover:shadow-blue-600/25 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing checkout...
              </>
            ) : (
              <>
                {plan.buttonText}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => (window.location.href = '/onboarding')}
            className="group mb-8 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-950 px-5 py-4 text-sm font-bold text-white transition-all duration-300 hover:border-zinc-700 hover:bg-zinc-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-zinc-500/20 dark:border-white/10 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] sm:text-base"
          >
            {plan.buttonText}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        )}

        {/* Features */}
        <div className="mb-5 flex items-center justify-between border-t border-zinc-200 pt-6 dark:border-white/10">
          <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">
            What's included
          </h4>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            {plan.features.length} features
          </span>
        </div>

        <ul className="flex flex-col gap-4">
          {plan.features.map((feature) => (
            <FeatureItem key={feature} pro={isPro}>
              {feature}
            </FeatureItem>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

export default function PricingTable() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpgradePro = async () => {
    if (loading) return;

    setLoading(true);
    setError('');

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error('Unable to verify your session. Please try again.');
      }

      const userId = session?.user?.id || 'guest';

      const response = await fetch(
        `${API_BASE_URL}/api/billing/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId,
            billingCycle: 'monthly',
            returnUrl: `${window.location.origin}/upgrade/success`,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || 'Could not start checkout. Please try again.'
        );
      }

      if (!data.url) {
        throw new Error(
          data.message || 'Checkout link was not returned by the server.'
        );
      }

      // Redirect only when the backend provides a valid checkout URL.
      window.location.assign(data.url);
    } catch (err) {
      console.error('Checkout error:', err);
      setError(
        err.message || 'Something went wrong. Please try again in a moment.'
      );
      setLoading(false);
    }
  };

  return (
    <section
      id="pricing"
      className="relative isolate overflow-hidden px-4 py-20 font-sans text-zinc-900 transition-colors duration-300 dark:text-white sm:px-6 sm:py-24 lg:py-32"
    >
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute left-1/2 top-16 h-80 w-80 -translate-x-1/2 rounded-full bg-blue-500/[0.08] blur-[110px]" />
        <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-violet-500/[0.06] blur-[100px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zinc-300/70 to-transparent dark:via-white/10" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/[0.07] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">
            <Zap className="h-3.5 w-3.5" />
            Simple, transparent pricing
          </div>

          <h2 className="text-3xl font-black leading-tight tracking-[-0.04em] text-zinc-950 dark:text-white sm:text-5xl lg:text-6xl">
            Start free.
            <span className="block bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
              Go further with Pro.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-600 dark:text-zinc-400 sm:text-base">
            Everything you need to build a portfolio that tells your story.
            Choose the plan that fits where you are today.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-500" />
              Start for free
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Secure checkout
            </span>
            <span className="inline-flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-emerald-500" />
              Built for developers
            </span>
          </div>
        </motion.div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 md:gap-7 lg:gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: index * 0.12,
                ease: 'easeOut',
              }}
              className="h-full"
            >
              <PricingCard
                plan={plan}
                onUpgrade={handleUpgradePro}
                loading={loading}
              />
            </motion.div>
          ))}
        </div>

        {/* Checkout error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="mx-auto mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Checkout couldn't be started</p>
              <p className="mt-1 leading-6">{error}</p>
              <button
                type="button"
                onClick={handleUpgradePro}
                className="mt-2 font-bold underline underline-offset-4 hover:no-underline"
              >
                Try again
              </button>
            </div>
          </motion.div>
        )}

        {/* Pro value proposition */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-12 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/70 p-6 dark:border-white/[0.08] dark:bg-white/[0.025] sm:mt-16 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
            <div>
              <span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4 w-4" />
                Built for your next move
              </span>

              <h3 className="max-w-md text-2xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
                More than a portfolio.
                <span className="block text-zinc-500 dark:text-zinc-400">
                  Your professional toolkit.
                </span>
              </h3>

              <p className="mt-4 max-w-md text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                Present your work, customize your online identity, and prepare
                your next career opportunity in one place.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {proHighlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-zinc-200/80 bg-white p-4 transition-colors hover:border-blue-500/30 dark:border-white/[0.08] dark:bg-white/[0.025] dark:hover:border-blue-400/30 sm:p-5"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-300">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {item.title}
                    </h4>

                    <p className="mt-2 text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Footer note */}
        <p className="mt-8 text-center text-xs leading-6 text-zinc-500 dark:text-zinc-500">
          Questions about plans or billing? Check your account's current plan
          details before upgrading.
        </p>
      </div>
    </section>
  );
}
