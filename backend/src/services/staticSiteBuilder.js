function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHref(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return null;
}

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'P';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Generates a self-contained static index.html file with inline CSS,
 * responsive layout, dark/light theme support, and conditional section rendering.
 */
export function buildStaticPortfolioHtml(profile = {}) {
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
  const otherLinks = Array.isArray(links.other) ? links.other.filter((l) => safeHref(l?.url)) : [];

  const hasContact = Boolean(
    data.email ||
      data.phone ||
      data.location ||
      safeHref(links.linkedin) ||
      safeHref(links.github) ||
      safeHref(links.website) ||
      otherLinks.length > 0
  );

  const navItems = [];
  if (data.about) navItems.push({ id: 'about', label: 'About' });
  if (skills.length > 0) navItems.push({ id: 'skills', label: 'Skills' });
  if (experience.length > 0) navItems.push({ id: 'experience', label: 'Experience' });
  if (projects.length > 0) navItems.push({ id: 'projects', label: 'Projects' });
  if (education.length > 0) navItems.push({ id: 'education', label: 'Education' });
  if (certifications.length > 0) navItems.push({ id: 'certifications', label: 'Certifications' });
  if (achievements.length > 0) navItems.push({ id: 'achievements', label: 'Achievements' });
  if (hasContact) navItems.push({ id: 'contact', label: 'Contact' });

  const pageTitle = data.name
    ? `${esc(data.name)}${data.headline ? ` — ${esc(data.headline)}` : ''}`
    : 'Portfolio';

  const initials = esc(getInitials(data.name));

  const navLinksHtml = navItems
    .map((item) => `<a href="#${item.id}" class="nav-link">${esc(item.label)}</a>`)
    .join('\n          ');

  const socialButtons = [];
  if (safeHref(links.linkedin)) {
    socialButtons.push(`<a href="${esc(safeHref(links.linkedin))}" target="_blank" rel="noopener noreferrer" class="btn-outline">LinkedIn</a>`);
  }
  if (safeHref(links.github)) {
    socialButtons.push(`<a href="${esc(safeHref(links.github))}" target="_blank" rel="noopener noreferrer" class="btn-outline">GitHub</a>`);
  }
  if (safeHref(links.website)) {
    socialButtons.push(`<a href="${esc(safeHref(links.website))}" target="_blank" rel="noopener noreferrer" class="btn-outline">Website</a>`);
  }
  for (const l of otherLinks) {
    socialButtons.push(`<a href="${esc(safeHref(l.url))}" target="_blank" rel="noopener noreferrer" class="btn-outline">${esc(l.label || 'Link')}</a>`);
  }
  if (data.email) {
    socialButtons.push(`<a href="mailto:${esc(data.email)}" class="btn-primary">Contact Me</a>`);
  }

  const aboutHtml = data.about
    ? `<section id="about" class="section">
        <h2 class="section-title">About Me</h2>
        <div class="card about-text">${esc(data.about)}</div>
      </section>`
    : '';

  const skillsHtml =
    skills.length > 0
      ? `<section id="skills" class="section">
          <h2 class="section-title">Technical &amp; Professional Skills</h2>
          <div class="grid-2">
            ${skills
              .map(
                (group) => `<div class="card">
                <h3 class="group-title">${esc(group.category || 'Skills')}</h3>
                <div class="chips">
                  ${group.items.map((item) => `<span class="chip">${esc(item)}</span>`).join('')}
                </div>
              </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

  const experienceHtml =
    experience.length > 0
      ? `<section id="experience" class="section">
          <h2 class="section-title">Work Experience &amp; Internships</h2>
          <div class="timeline">
            ${experience
              .map((exp) => {
                const dateRange = [exp.startDate, exp.endDate].filter(Boolean).map(esc).join(' – ');
                const sub = [exp.company, exp.location].filter(Boolean).map(esc).join(' • ');
                const bullets = Array.isArray(exp.bullets) && exp.bullets.length > 0
                  ? `<ul class="bullets">${exp.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                  : '';
                return `<article class="timeline-item">
                  <span class="timeline-dot"></span>
                  <div class="card">
                    <div class="card-header">
                      <div>
                        <div class="title-row">
                          <h3>${esc(exp.role || 'Role')}</h3>
                          <span class="badge">${exp.type === 'internship' ? 'Internship' : 'Experience'}</span>
                        </div>
                        ${sub ? `<p class="muted">${sub}</p>` : ''}
                      </div>
                      ${dateRange ? `<span class="date">${dateRange}</span>` : ''}
                    </div>
                    ${bullets}
                  </div>
                </article>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const projectsHtml =
    projects.length > 0
      ? `<section id="projects" class="section">
          <h2 class="section-title">Projects</h2>
          <div class="grid-2">
            ${projects
              .map((proj) => {
                const projLinks = [];
                if (safeHref(proj.links?.github)) {
                  projLinks.push(`<a href="${esc(safeHref(proj.links.github))}" target="_blank" rel="noopener noreferrer" class="mini-link">GitHub</a>`);
                }
                if (safeHref(proj.links?.live || proj.links?.other)) {
                  projLinks.push(`<a href="${esc(safeHref(proj.links.live || proj.links.other))}" target="_blank" rel="noopener noreferrer" class="mini-link">Live</a>`);
                }
                const techHtml =
                  Array.isArray(proj.tech) && proj.tech.length > 0
                    ? `<div class="chips" style="margin-top:16px">${proj.tech.map((t) => `<span class="chip-accent">${esc(t)}</span>`).join('')}</div>`
                    : '';
                return `<article class="card project-card">
                  <div>
                    <div class="card-header">
                      <h3>${esc(proj.name || 'Project')}</h3>
                      ${projLinks.length > 0 ? `<div class="proj-links">${projLinks.join('')}</div>` : ''}
                    </div>
                    ${proj.description ? `<p class="muted" style="margin-top:10px">${esc(proj.description)}</p>` : ''}
                  </div>
                  ${techHtml}
                </article>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const educationHtml =
    education.length > 0
      ? `<section id="education" class="section">
          <h2 class="section-title">Education</h2>
          <div class="grid-2">
            ${education
              .map((edu) => {
                const degreeLine = [edu.degree, edu.field].filter(Boolean).map(esc).join(' — ');
                const dateRange = [edu.startDate, edu.endDate].filter(Boolean).map(esc).join(' – ');
                const highlights =
                  Array.isArray(edu.highlights) && edu.highlights.length > 0
                    ? `<ul class="bullets">${edu.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
                    : '';
                return `<article class="card">
                  <h3>${esc(edu.institution || edu.degree || 'Education')}</h3>
                  ${degreeLine ? `<p class="accent" style="margin-top:4px;font-weight:600;font-size:14px">${degreeLine}</p>` : ''}
                  ${dateRange || edu.grade ? `<p class="muted" style="margin-top:6px;font-size:13px">${[dateRange, edu.grade ? `Grade: ${esc(edu.grade)}` : ''].filter(Boolean).join(' • ')}</p>` : ''}
                  ${highlights}
                </article>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const certsHtml =
    certifications.length > 0
      ? `<section id="certifications" class="section">
          <h2 class="section-title">Certifications</h2>
          <div class="grid-2">
            ${certifications
              .map((cert) => {
                const sub = [cert.issuer, cert.date].filter(Boolean).map(esc).join(' • ');
                const href = safeHref(cert.url);
                return `<article class="card cert-card">
                  <div>
                    <h3>${esc(cert.name || 'Certification')}</h3>
                    ${sub ? `<p class="muted" style="margin-top:4px;font-size:13px">${sub}</p>` : ''}
                  </div>
                  ${href ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" class="mini-link">Verify</a>` : ''}
                </article>`;
              })
              .join('')}
          </div>
        </section>`
      : '';

  const achievementsHtml =
    achievements.length > 0
      ? `<section id="achievements" class="section">
          <h2 class="section-title">Achievements &amp; Honors</h2>
          <div class="card">
            <ul class="bullets">
              ${achievements.map((a) => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        </section>`
      : '';

  const contactHtml = hasContact
    ? `<section id="contact" class="section">
        <div class="card contact-card">
          <h2>Get in Touch</h2>
          <p class="muted" style="max-width:520px;margin:8px auto 0">Interested in collaborating or discussing opportunities? Reach out directly via email or connect below.</p>
          <div class="contact-actions">
            ${data.email ? `<a href="mailto:${esc(data.email)}" class="btn-primary">${esc(data.email)}</a>` : ''}
            ${safeHref(links.linkedin) ? `<a href="${esc(safeHref(links.linkedin))}" target="_blank" rel="noopener noreferrer" class="btn-outline">LinkedIn</a>` : ''}
            ${safeHref(links.github) ? `<a href="${esc(safeHref(links.github))}" target="_blank" rel="noopener noreferrer" class="btn-outline">GitHub</a>` : ''}
          </div>
        </div>
      </section>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle}</title>
  <meta name="description" content="${esc(data.about || data.headline || pageTitle)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #020617;
      --surface: rgba(15, 23, 42, 0.85);
      --border: rgba(51, 65, 85, 0.8);
      --text: #f1f5f9;
      --muted: #94a3b8;
      --accent: #818cf8;
      --accent-bg: rgba(99, 102, 241, 0.14);
      --chip-bg: rgba(30, 41, 59, 0.8);
    }
    @media (prefers-color-scheme: light) {
      :root:not([data-theme="dark"]) {
        --bg: #f8fafc;
        --surface: #ffffff;
        --border: #e2e8f0;
        --text: #0f172a;
        --muted: #475569;
        --accent: #4f46e5;
        --accent-bg: rgba(79, 70, 229, 0.1);
        --chip-bg: #f1f5f9;
      }
    }
    [data-theme="light"] {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #4f46e5;
      --accent-bg: rgba(79, 70, 229, 0.1);
      --chip-bg: #f1f5f9;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    body { background: var(--bg); color: var(--text); line-height: 1.6; -webkit-font-smoothing: antialiased; }
    a { color: inherit; text-decoration: none; }
    .container { max-width: 1080px; margin: 0 auto; padding: 0 20px; }
    header.nav { position: sticky; top: 0; z-index: 40; backdrop-filter: blur(16px); background: color-mix(in srgb, var(--bg) 82%, transparent); border-bottom: 1px solid var(--border); }
    .nav-inner { display: flex; align-items: center; justify-content: space-between; padding: 12px 20px; max-width: 1080px; margin: 0 auto; gap: 16px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 15px; }
    .avatar-sm { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #6366f1, #06b6d4); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; }
    .nav-links { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .nav-link { padding: 6px 10px; border-radius: 8px; font-size: 13px; font-weight: 600; color: var(--muted); transition: color .2s, background .2s; }
    .nav-link:hover { color: var(--accent); background: var(--accent-bg); }
    .theme-btn { border: 1px solid var(--border); background: var(--surface); color: var(--text); border-radius: 10px; padding: 8px 12px; font-size: 12px; font-weight: 600; cursor: pointer; }
    main { padding: 48px 0 72px; display: flex; flex-direction: column; gap: 56px; }
    .hero { border-radius: 24px; border: 1px solid rgba(99, 102, 241, 0.28); background: linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(6, 182, 212, 0.08)); padding: 40px; display: flex; gap: 28px; align-items: center; flex-wrap: wrap; }
    .avatar-lg { width: 88px; height: 88px; border-radius: 18px; background: linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 900; flex-shrink: 0; }
    .hero h1 { font-size: clamp(1.9rem, 4vw, 3rem); font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
    .headline { margin-top: 8px; font-size: 1.15rem; font-weight: 600; color: var(--accent); overflow-wrap: anywhere; }
    .meta-row { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 16px; font-size: 14px; color: var(--muted); }
    .actions { margin-top: 22px; display: flex; flex-wrap: wrap; gap: 10px; }
    .btn-primary { display: inline-flex; align-items: center; min-height: 42px; padding: 0 18px; border-radius: 12px; background: #4f46e5; color: #fff; font-size: 14px; font-weight: 600; }
    .btn-outline { display: inline-flex; align-items: center; min-height: 42px; padding: 0 16px; border-radius: 12px; border: 1px solid var(--border); background: var(--surface); font-size: 14px; font-weight: 600; }
    .section { scroll-margin-top: 80px; }
    .section-title { font-size: 1.5rem; font-weight: 800; margin-bottom: 20px; }
    .card { border: 1px solid var(--border); background: var(--surface); border-radius: 18px; padding: 24px; overflow-wrap: anywhere; }
    .about-text { white-space: pre-line; color: var(--muted); font-size: 1.05rem; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px; }
    .group-title { font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: var(--accent); margin-bottom: 12px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { background: var(--chip-bg); border: 1px solid var(--border); padding: 5px 11px; border-radius: 8px; font-size: 13px; font-weight: 500; }
    .chip-accent { background: var(--accent-bg); border: 1px solid rgba(99, 102, 241, 0.25); color: var(--accent); padding: 4px 10px; border-radius: 7px; font-size: 12px; font-weight: 600; }
    .timeline { display: flex; flex-direction: column; gap: 18px; border-left: 2px solid rgba(99, 102, 241, 0.3); padding-left: 24px; margin-left: 8px; }
    .timeline-item { position: relative; }
    .timeline-dot { position: absolute; left: -31px; top: 26px; width: 12px; height: 12px; border-radius: 999px; background: #6366f1; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2); }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .badge { font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 2px 9px; border-radius: 999px; background: var(--accent-bg); color: var(--accent); }
    .muted { color: var(--muted); }
    .accent { color: var(--accent); }
    .date { font-size: 13px; color: var(--muted); font-weight: 500; }
    .bullets { margin-top: 14px; padding-left: 20px; color: var(--muted); display: flex; flex-direction: column; gap: 6px; }
    .project-card { display: flex; flex-direction: column; justify-content: space-between; }
    .proj-links { display: flex; gap: 8px; }
    .mini-link { font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 8px; border: 1px solid var(--border); color: var(--accent); }
    .cert-card { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .contact-card { text-align: center; padding: 36px 24px; }
    .contact-actions { margin-top: 20px; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
    footer { border-top: 1px solid var(--border); padding: 28px 20px; text-align: center; font-size: 13px; color: var(--muted); }
    @media (max-width: 640px) {
      .hero { padding: 24px; }
      .nav-links { display: none; }
    }
    @media print {
      header.nav, .theme-btn { display: none !important; }
      body { background: #fff; color: #000; }
      .card { border-color: #cbd5e1; break-inside: avoid; }
    }
  </style>
</head>
<body>
  <header class="nav">
    <div class="nav-inner">
      <a href="#top" class="brand">
        <span class="avatar-sm">${initials}</span>
        <span>${esc(data.name || 'Portfolio')}</span>
      </a>
      <nav class="nav-links" aria-label="Sections">
        ${navLinksHtml}
      </nav>
      <button type="button" class="theme-btn" id="themeToggle">Theme</button>
    </div>
  </header>

  <main id="top" class="container">
    <section class="hero">
      <div class="avatar-lg">${initials}</div>
      <div style="flex:1;min-width:240px">
        <h1>${esc(data.name || 'Candidate Portfolio')}</h1>
        ${data.headline ? `<p class="headline">${esc(data.headline)}</p>` : ''}
        ${
          data.location || data.email || data.phone
            ? `<div class="meta-row">
                ${data.location ? `<span>${esc(data.location)}</span>` : ''}
                ${data.email ? `<a href="mailto:${esc(data.email)}">${esc(data.email)}</a>` : ''}
                ${data.phone ? `<a href="tel:${esc(data.phone)}">${esc(data.phone)}</a>` : ''}
              </div>`
            : ''
        }
        ${socialButtons.length > 0 ? `<div class="actions">${socialButtons.join('')}</div>` : ''}
      </div>
    </section>

    ${aboutHtml}
    ${skillsHtml}
    ${experienceHtml}
    ${projectsHtml}
    ${educationHtml}
    ${certsHtml}
    ${achievementsHtml}
    ${contactHtml}
  </main>

  <footer>
    <p>${data.name ? `${esc(data.name)} — ` : ''}Generated with Portfolio.io</p>
  </footer>

  <script>
    (function () {
      var btn = document.getElementById('themeToggle');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var root = document.documentElement;
        var current = root.getAttribute('data-theme');
        var next = current === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
      });
    })();
  </script>
</body>
</html>`;
}

