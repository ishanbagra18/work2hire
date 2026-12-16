import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  ExternalLink,
  Briefcase,
  GraduationCap,
  Award,
  Code2,
  FolderGit2,
  Trophy,
  Menu,
  X,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-react';

const Github = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const Linkedin = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'P';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function FlagshipPortfolioTemplate({ profile }) {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('top');

  const data = profile || {};
  const links = data.links || {};
  const education = Array.isArray(data.education) ? data.education : [];
  const experience = Array.isArray(data.experience) ? data.experience : [];
  const skills = Array.isArray(data.skills)
    ? data.skills.filter((g) => Array.isArray(g?.items) && g.items.length > 0)
    : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const certifications = Array.isArray(data.certifications) ? data.certifications : [];
  const achievements = Array.isArray(data.achievements) ? data.achievements.filter(Boolean) : [];

  const hasContact = Boolean(
    data.email ||
      data.phone ||
      data.location ||
      links.linkedin ||
      links.github ||
      links.website ||
      (Array.isArray(links.other) && links.other.length > 0)
  );

  const navItems = useMemo(() => {
    const items = [];
    if (data.about) items.push({ id: 'about', label: 'About' });
    if (skills.length > 0) items.push({ id: 'skills', label: 'Skills' });
    if (experience.length > 0) items.push({ id: 'experience', label: 'Experience' });
    if (projects.length > 0) items.push({ id: 'projects', label: 'Projects' });
    if (education.length > 0) items.push({ id: 'education', label: 'Education' });
    if (certifications.length > 0) items.push({ id: 'certifications', label: 'Certifications' });
    if (achievements.length > 0) items.push({ id: 'achievements', label: 'Achievements' });
    if (hasContact) items.push({ id: 'contact', label: 'Contact' });
    return items;
  }, [data.about, skills.length, experience.length, projects.length, education.length, certifications.length, achievements.length, hasContact]);

  useEffect(() => {
    if (navItems.length === 0) return;
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'top';
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [navItems]);

  const scrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const bgMain = dark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardCls = dark
    ? 'bg-slate-900/75 border-slate-800/90 hover:border-indigo-500/40'
    : 'bg-white border-slate-200/90 hover:border-indigo-400/60 shadow-sm';
  const mutedCls = dark ? 'text-slate-400' : 'text-slate-600';
  const navCls = dark
    ? 'bg-slate-950/80 border-slate-800/80 text-slate-200'
    : 'bg-white/85 border-slate-200/80 text-slate-800';

  return (
    <div id="top" className={`min-h-screen transition-colors duration-300 ${bgMain} font-sans antialiased print:bg-white print:text-black`}>
      {/* Sticky Glass Navbar */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl print:hidden ${navCls}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left font-bold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg px-1"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-extrabold text-white shadow-md">
              {getInitials(data.name)}
            </span>
            <span className="truncate max-w-[180px] sm:max-w-[240px] text-sm sm:text-base">
              {data.name || 'Portfolio'}
            </span>
          </button>

          {/* Desktop Nav */}
          <nav aria-label="Portfolio sections" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeSection === item.id
                    ? 'bg-indigo-500/15 text-indigo-400'
                    : `${mutedCls} hover:text-indigo-400`
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition cursor-pointer ${
                dark ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-amber-300' : 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {navItems.length > 0 && (
              <button
                type="button"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className={`md:hidden flex h-10 w-10 items-center justify-center rounded-xl border transition cursor-pointer ${
                  dark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-200 bg-slate-100 text-slate-800'
                }`}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && navItems.length > 0 && (
          <nav aria-label="Mobile portfolio sections" className={`md:hidden border-t px-4 py-3 space-y-1 ${dark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-white'}`}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  activeSection === item.id
                    ? 'bg-indigo-500/15 text-indigo-400'
                    : `${mutedCls} hover:bg-indigo-500/10`
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 space-y-16 sm:space-y-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border p-6 sm:p-10 md:p-14 transition-colors bg-gradient-to-br from-indigo-500/10 via-transparent to-cyan-500/10 border-indigo-500/20">
          <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-2xl sm:text-3xl font-black text-white shadow-xl shadow-indigo-500/25">
              {getInitials(data.name)}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight break-words">
                {data.name || 'Candidate Portfolio'}
              </h1>

              {data.headline && (
                <p className="mt-2 text-lg sm:text-xl font-medium text-indigo-400 break-words">
                  {data.headline}
                </p>
              )}

              {(data.location || data.email || data.phone) && (
                <div className={`mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ${mutedCls}`}>
                  {data.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span className="break-words">{data.location}</span>
                    </span>
                  )}
                  {data.email && (
                    <a href={`mailto:${data.email}`} className="inline-flex items-center gap-1.5 hover:text-indigo-400 transition break-all">
                      <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>{data.email}</span>
                    </a>
                  )}
                  {data.phone && (
                    <a href={`tel:${data.phone}`} className="inline-flex items-center gap-1.5 hover:text-indigo-400 transition">
                      <Phone className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>{data.phone}</span>
                    </a>
                  )}
                </div>
              )}

              {/* Social Links */}
              {(links.linkedin || links.github || links.website || data.email || (Array.isArray(links.other) && links.other.length > 0)) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {links.linkedin && (
                    <a
                      href={links.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition ${cardCls}`}
                    >
                      <Linkedin className="h-4 w-4 text-sky-400" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {links.github && (
                    <a
                      href={links.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition ${cardCls}`}
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {links.website && (
                    <a
                      href={links.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition ${cardCls}`}
                    >
                      <Globe className="h-4 w-4 text-emerald-400" />
                      <span>Website</span>
                    </a>
                  )}
                  {Array.isArray(links.other) &&
                    links.other.map((item, idx) => (
                      <a
                        key={`${item.url}-${idx}`}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold transition ${cardCls}`}
                      >
                        <ExternalLink className="h-4 w-4 text-indigo-400" />
                        <span>{item.label || 'Link'}</span>
                      </a>
                    ))}
                  {data.email && (
                    <a
                      href={`mailto:${data.email}`}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Contact Me</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* About Me */}
        {data.about && (
          <section id="about" className="scroll-mt-24">
            <SectionHeading icon={Code2} title="About Me" />
            <div className={`rounded-2xl border p-6 sm:p-8 leading-relaxed text-base sm:text-lg ${cardCls} ${mutedCls}`}>
              <p className="whitespace-pre-line break-words">{data.about}</p>
            </div>
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section id="skills" className="scroll-mt-24">
            <SectionHeading icon={Code2} title="Technical & Professional Skills" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {skills.map((group, idx) => (
                <div key={`${group.category}-${idx}`} className={`rounded-2xl border p-6 transition ${cardCls}`}>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-400 mb-4">
                    {group.category || 'Skills'}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill, sIdx) => (
                      <span
                        key={`${skill}-${sIdx}`}
                        className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium ${
                          dark
                            ? 'border-slate-700/80 bg-slate-800/70 text-slate-200'
                            : 'border-slate-200 bg-slate-100 text-slate-800'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section id="experience" className="scroll-mt-24">
            <SectionHeading icon={Briefcase} title="Work Experience & Internships" />
            <div className="relative space-y-6 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-indigo-500/30 sm:before:left-6">
              {experience.map((exp, idx) => (
                <article key={idx} className="relative pl-10 sm:pl-14">
                  <span className="absolute left-2.5 sm:left-4.5 top-6 h-3 w-3 -translate-x-1/2 rounded-full bg-indigo-500 ring-4 ring-indigo-500/20" />
                  <div className={`rounded-2xl border p-6 transition ${cardCls}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg sm:text-xl font-bold break-words">
                            {exp.role || 'Role'}
                          </h3>
                          <span className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-400">
                            {exp.type === 'internship' ? 'Internship' : 'Experience'}
                          </span>
                        </div>
                        {(exp.company || exp.location) && (
                          <p className={`mt-1 text-sm font-medium ${mutedCls}`}>
                            {[exp.company, exp.location].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>

                      {(exp.startDate || exp.endDate) && (
                        <span className={`text-xs sm:text-sm font-medium shrink-0 ${mutedCls}`}>
                          {[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}
                        </span>
                      )}
                    </div>

                    {Array.isArray(exp.bullets) && exp.bullets.length > 0 && (
                      <ul className={`mt-4 space-y-2 text-sm sm:text-base list-disc pl-5 ${mutedCls}`}>
                        {exp.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="break-words leading-relaxed">
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section id="projects" className="scroll-mt-24">
            <SectionHeading icon={FolderGit2} title="Projects" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj, idx) => (
                <article key={idx} className={`flex flex-col justify-between rounded-2xl border p-6 transition ${cardCls}`}>
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg sm:text-xl font-bold break-words">
                        {proj.name || 'Untitled Project'}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {proj.links?.github && (
                          <a
                            href={proj.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${proj.name || 'Project'} GitHub repository`}
                            className={`p-2 rounded-lg border transition hover:text-indigo-400 ${cardCls}`}
                          >
                            <Github className="h-4 w-4" />
                          </a>
                        )}
                        {(proj.links?.live || proj.links?.other) && (
                          <a
                            href={proj.links.live || proj.links.other}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${proj.name || 'Project'} live link`}
                            className={`p-2 rounded-lg border transition hover:text-indigo-400 ${cardCls}`}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>

                    {proj.description && (
                      <p className={`mt-3 text-sm sm:text-base leading-relaxed break-words ${mutedCls}`}>
                        {proj.description}
                      </p>
                    )}
                  </div>

                  {Array.isArray(proj.tech) && proj.tech.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {proj.tech.map((t, tIdx) => (
                        <span
                          key={`${t}-${tIdx}`}
                          className="rounded-md bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-400"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section id="education" className="scroll-mt-24">
            <SectionHeading icon={GraduationCap} title="Education" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {education.map((edu, idx) => (
                <article key={idx} className={`rounded-2xl border p-6 transition ${cardCls}`}>
                  <h3 className="text-lg font-bold break-words">
                    {edu.institution || edu.degree || 'Education'}
                  </h3>
                  {(edu.degree || edu.field) && (
                    <p className="mt-1 text-sm font-semibold text-indigo-400 break-words">
                      {[edu.degree, edu.field].filter(Boolean).join(' — ')}
                    </p>
                  )}
                  <div className={`mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm ${mutedCls}`}>
                    {(edu.startDate || edu.endDate) && (
                      <span>{[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}</span>
                    )}
                    {edu.grade && <span>Grade: {edu.grade}</span>}
                  </div>
                  {Array.isArray(edu.highlights) && edu.highlights.length > 0 && (
                    <ul className={`mt-3 space-y-1 text-sm list-disc pl-5 ${mutedCls}`}>
                      {edu.highlights.map((h, hIdx) => (
                        <li key={hIdx} className="break-words">{h}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <section id="certifications" className="scroll-mt-24">
            <SectionHeading icon={Award} title="Certifications" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {certifications.map((cert, idx) => (
                <article key={idx} className={`rounded-2xl border p-5 flex items-start justify-between gap-4 transition ${cardCls}`}>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base break-words">{cert.name || 'Certification'}</h3>
                    {(cert.issuer || cert.date) && (
                      <p className={`mt-1 text-xs sm:text-sm ${mutedCls}`}>
                        {[cert.issuer, cert.date].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                  {cert.url && (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify ${cert.name || 'certification'}`}
                      className="shrink-0 p-2 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <section id="achievements" className="scroll-mt-24">
            <SectionHeading icon={Trophy} title="Achievements & Honors" />
            <div className={`rounded-2xl border p-6 ${cardCls}`}>
              <ul className={`space-y-3 text-sm sm:text-base ${mutedCls}`}>
                {achievements.map((ach, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
                    <span className="break-words leading-relaxed">{ach}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Contact CTA */}
        {hasContact && (
          <section id="contact" className="scroll-mt-24">
            <div className={`rounded-3xl border p-8 sm:p-10 text-center ${cardCls}`}>
              <h2 className="text-2xl sm:text-3xl font-extrabold">Get in Touch</h2>
              <p className={`mt-2 text-sm sm:text-base max-w-xl mx-auto ${mutedCls}`}>
                Interested in collaborating or discussing opportunities? Reach out directly via email or connect below.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {data.email && (
                  <a
                    href={`mailto:${data.email}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{data.email}</span>
                  </a>
                )}
                {links.linkedin && (
                  <a
                    href={links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${cardCls}`}
                  >
                    <Linkedin className="h-4 w-4 text-sky-400" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {links.github && (
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${cardCls}`}
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className={`border-t py-8 text-center text-xs ${dark ? 'border-slate-800/80 text-slate-500' : 'border-slate-200 text-slate-500'}`}>
        <p>{data.name ? `${data.name} — ` : ''}Generated with Portfolio.io</p>
      </footer>
    </div>
  );
}

function SectionHeading({ icon: Icon, title }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h2>
    </div>
  );
}
