
import React, { useState, useId } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  ChevronDown,
  HelpCircle,
  Sparkles,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";

const FAQS = [
  {
    q: "How does the AI portfolio generator work?",
    a: "Simply upload your PDF resume or connect your GitHub profile. Our AI engine parses your work experience, projects, tech stack, and certifications, then organizes them into a responsive portfolio layout that you can customize.",
  },
  {
    q: "Can I reorder sections and customize colors?",
    a: "Yes! Customize your portfolio with section reordering and theme options, including colors, fonts, and border radius. Where supported by your selected template, changes appear in the live preview as you make them.",
  },
  {
    q: "How does the ATS Resume Checker work?",
    a: "Our ATS checker compares your resume with a job description to help identify relevant keywords, skills, and areas for improvement. Use the results as guidance to refine your resume; an ATS score cannot guarantee that an employer's screening system will accept it.",
  },
  {
    q: "Can I connect a custom domain to my portfolio site?",
    a: "Custom-domain availability depends on your plan and the features enabled for your account. If supported, you can connect your domain and follow the setup instructions to publish your portfolio.",
  },
  {
    q: "Is there a free plan available?",
    a: "You can get started with the free options available on Portfolio.AI. Available templates, portfolio limits, publishing options, and other features depend on the current plan details.",
  },
];

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);
  const instanceId = useId();

  const toggleFaq = (index) => {
    setOpenIndex((current) => (current === index ? -1 : index));
  };

  return (
    <section
      aria-labelledby={`${instanceId}-heading`}
      className="relative isolate overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:py-32"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-20 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-500/[0.08] blur-[100px] dark:bg-blue-500/[0.10]" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-indigo-500/[0.07] blur-[110px] dark:bg-indigo-500/[0.10]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_80%,transparent)]" />
      </div>

      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/[0.06] px-4 py-2 text-xs font-bold tracking-wide text-blue-700 dark:text-blue-300 sm:text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/10">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            Everything you need to know
          </div>

          <h2
            id={`${instanceId}-heading`}
            className="text-3xl font-black leading-[1.12] tracking-[-0.045em] text-zinc-950 dark:text-white sm:text-5xl lg:text-[3.5rem]"
          >
            Questions?
            <span className="mt-1 block bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 bg-clip-text pb-1 text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-sky-300">
              We've got answers.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-600 dark:text-zinc-400 sm:text-base">
            Everything about building your portfolio, customizing templates,
            and making your next career move with Portfolio.AI.
          </p>

          <div className="mx-auto mt-7 flex items-center justify-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <HelpCircle className="h-4 w-4 text-blue-500" />
            <span>{FAQS.length} frequently asked questions</span>
          </div>
        </motion.div>

        {/* Accordion */}
        <LayoutGroup>
          <div className="space-y-3 sm:space-y-4">
            {FAQS.map((faq, index) => {
              const isOpen = openIndex === index;
              const buttonId = `${instanceId}-question-${index}`;
              const panelId = `${instanceId}-answer-${index}`;

              return (
                <motion.div
                  key={faq.q}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.045,
                    layout: { duration: 0.25 },
                  }}
                  className={`group relative overflow-hidden rounded-2xl border transition-colors duration-300 sm:rounded-3xl ${
                    isOpen
                      ? "border-blue-300/70 bg-white shadow-xl shadow-blue-950/[0.045] dark:border-blue-400/25 dark:bg-white/[0.045] dark:shadow-black/10"
                      : "border-zinc-200/80 bg-white/75 shadow-sm hover:border-blue-200 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.02] dark:hover:border-white/[0.16] dark:hover:bg-white/[0.035]"
                  }`}
                >
                  {/* Active accent */}
                  <div
                    className={`absolute bottom-4 left-0 top-4 w-[3px] rounded-r-full bg-gradient-to-b from-blue-500 to-indigo-500 transition-opacity duration-300 ${
                      isOpen ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleFaq(index)}
                      className="flex w-full items-center gap-3 px-4 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:gap-5 sm:px-6 sm:py-6 lg:px-7"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors duration-300 sm:h-10 sm:w-10 ${
                          isOpen
                            ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20"
                            : "border border-zinc-200 bg-zinc-50 text-zinc-500 group-hover:border-blue-200 group-hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.035] dark:text-zinc-400 dark:group-hover:text-blue-300"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span
                        className={`min-w-0 flex-1 text-sm font-bold leading-6 transition-colors sm:text-base lg:text-[17px] ${
                          isOpen
                            ? "text-blue-700 dark:text-blue-300"
                            : "text-zinc-800 group-hover:text-zinc-950 dark:text-zinc-100 dark:group-hover:text-white"
                        }`}
                      >
                        {faq.q}
                      </span>

                      <motion.span
                        animate={{
                          rotate: isOpen ? 180 : 0,
                          backgroundColor: isOpen
                            ? "rgba(59,130,246,0.12)"
                            : "rgba(148,163,184,0.08)",
                        }}
                        transition={{ duration: 0.25 }}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-200/80 text-zinc-500 dark:border-white/10 dark:text-zinc-300 sm:h-10 sm:w-10"
                      >
                        <ChevronDown className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                      </motion.span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: 0.2 },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="ml-[3.25rem] border-t border-zinc-100 px-4 pb-6 pt-4 dark:border-white/[0.07] sm:ml-[4.5rem] sm:px-6 sm:pb-7 sm:pt-5 lg:ml-[5rem]">
                          <p className="max-w-2xl text-sm leading-7 text-zinc-600 dark:text-zinc-300 sm:text-[15px] sm:leading-8">
                            {faq.a}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Bottom contact card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="mt-10 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/80 p-5 shadow-sm dark:border-white/[0.09] dark:bg-white/[0.025] sm:mt-12 sm:rounded-3xl sm:p-7"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/15 to-indigo-500/15 text-blue-600 dark:text-blue-300">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white sm:text-base">
                  Still have questions?
                </h3>
                <p className="mt-1 text-xs leading-6 text-zinc-500 dark:text-zinc-400 sm:text-sm">
                  We're here to help you get started.
                </p>
              </div>
            </div>

            <a
              href="mailto:support@portfolio.ai"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-bold text-zinc-800 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:border-blue-400/30 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
            >
              Contact support
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
