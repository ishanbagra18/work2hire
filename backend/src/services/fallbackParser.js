import { normalizeProfile } from '../utils/validators.js';

const SECTION_PATTERNS = [
  { key: 'about', regex: /^(?:about(?:\s+me)?|summary|professional\s+summary|profile|objective|career\s+objective)\b[:\s-]*$/i },
  { key: 'education', regex: /^(?:education|academic\s+background|academics|qualifications)\b[:\s-]*$/i },
  { key: 'experience', regex: /^(?:experience|work\s+experience|professional\s+experience|employment|internships?|career\s+history)\b[:\s-]*$/i },
  { key: 'skills', regex: /^(?:skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack)\b[:\s-]*$/i },
  { key: 'projects', regex: /^(?:projects|personal\s+projects|academic\s+projects|key\s+projects|selected\s+projects)\b[:\s-]*$/i },
  { key: 'certifications', regex: /^(?:certifications?|licenses?\s*(?:&|and)?\s*certifications?|courses)\b[:\s-]*$/i },
  { key: 'achievements', regex: /^(?:achievements?|awards?(?:\s*(?:&|and)\s*honors?)?|honors?|accomplishments?)\b[:\s-]*$/i },
];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}/;
const URL_RE = /(?:https?:\/\/|www\.)[^\s|,;)>]+/gi;
const LINKEDIN_RE = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
const GITHUB_RE = /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i;

function stripBullet(line) {
  return line.replace(/^[\s•●▪◦\-–—*]+/, '').trim();
}

function isBulletLine(line) {
  return /^[\s]*[•●▪◦\-–—*]/.test(line);
}

function detectSectionKey(line) {
  const cleaned = line.replace(/[:\-–—_]+$/, '').trim();
  if (!cleaned || cleaned.length > 48) return null;
  for (const { key, regex } of SECTION_PATTERNS) {
    if (regex.test(cleaned)) return key;
  }
  return null;
}

function parseSkillsLines(lines) {
  const groups = [];
  for (const rawLine of lines) {
    const line = stripBullet(rawLine);
    if (!line) continue;
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx < 32) {
      const category = line.slice(0, colonIdx).trim();
      const items = line
        .slice(colonIdx + 1)
        .split(/[,|•;/]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        groups.push({ category, items });
        continue;
      }
    }
    const items = line
      .split(/[,|•;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 40);
    if (items.length > 0) {
      groups.push({ category: 'Technical Skills', items });
    }
  }

  // Merge duplicate categories
  const merged = new Map();
  for (const g of groups) {
    if (!merged.has(g.category)) merged.set(g.category, []);
    merged.get(g.category).push(...g.items);
  }
  return Array.from(merged.entries()).map(([category, items]) => ({ category, items }));
}

function parseEducationLines(lines) {
  const entries = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const looksLikeDegree = /\b(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|m\.?tech|m\.?s\.?|master|ph\.?d|diploma|high school|secondary|university|institute|college|school)\b/i.test(line);
    const dateMatch = line.match(/\b((?:19|20)\d{2})\s*[-–—to]+\s*((?:19|20)\d{2}|present|expected)\b/i)
      || line.match(/\b((?:19|20)\d{2})\b/);

    if (looksLikeDegree && (!current || (current.institution && current.degree))) {
      if (current) entries.push(current);
      current = {
        institution: /university|institute|college|school/i.test(line) ? line.replace(dateMatch?.[0] || '', '').replace(/[|]+$/, '').trim() : null,
        degree: !/university|institute|college|school/i.test(line) ? line.replace(dateMatch?.[0] || '', '').replace(/[|]+$/, '').trim() : null,
        field: null,
        startDate: dateMatch?.[2] ? dateMatch[1] : null,
        endDate: dateMatch?.[2] || dateMatch?.[1] || null,
        grade: null,
        highlights: [],
      };
    } else if (current) {
      const gradeMatch = line.match(/(?:cgpa|gpa|percentage|score)\s*[:\-]?\s*([0-9.]+(?:\s*\/\s*[0-9.]+|%)?)/i);
      if (gradeMatch && !current.grade) {
        current.grade = gradeMatch[1];
      } else if (!current.degree && /\b(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|m\.?tech|m\.?s\.?|master|diploma)\b/i.test(line)) {
        current.degree = line;
      } else if (!current.institution && /university|institute|college|school/i.test(line)) {
        current.institution = line;
      } else if (isBulletLine(rawLine)) {
        current.highlights.push(stripBullet(line));
      } else if (!current.degree) {
        current.degree = line;
      }
    } else {
      current = {
        institution: line,
        degree: null,
        field: null,
        startDate: dateMatch?.[2] ? dateMatch[1] : null,
        endDate: dateMatch?.[2] || dateMatch?.[1] || null,
        grade: null,
        highlights: [],
      };
    }
  }
  if (current) entries.push(current);
  return entries;
}

function parseExperienceLines(lines) {
  const entries = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(rawLine)) {
      if (!current) {
        current = { type: 'job', role: null, company: null, location: null, startDate: null, endDate: null, bullets: [] };
      }
      current.bullets.push(stripBullet(line));
      continue;
    }

    const dateMatch = line.match(/\b((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{4})\s*[-–—to]+\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{4}|present|current)\b/i);

    if (dateMatch || line.includes('|') || line.includes('—') || line.includes(' at ') || !current) {
      if (current && (current.role || current.company || current.bullets.length > 0)) {
        entries.push(current);
      }
      const cleanHeader = dateMatch ? line.replace(dateMatch[0], '').trim() : line;
      const parts = cleanHeader.split(/\s*[|@–—]\s*|\s+at\s+/i).map((p) => p.trim()).filter(Boolean);
      const role = parts[0] || cleanHeader || null;
      const company = parts[1] || null;
      const isIntern = /intern|trainee|co-op/i.test(`${role || ''} ${company || ''}`);

      current = {
        type: isIntern ? 'internship' : 'job',
        role,
        company,
        location: parts[2] || null,
        startDate: dateMatch?.[1] || null,
        endDate: dateMatch?.[2] || null,
        bullets: [],
      };
    } else if (!current.company && current.bullets.length === 0) {
      current.company = line;
    } else {
      current.bullets.push(line);
    }
  }
  if (current) entries.push(current);
  return entries;
}

function parseProjectsLines(lines) {
  const projects = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(rawLine)) {
      if (current) {
        const text = stripBullet(line);
        current.description = current.description ? `${current.description} ${text}` : text;
      }
      continue;
    }

    if (!current || (current.description && line.length < 90)) {
      if (current) projects.push(current);
      const pipeSplit = line.split(/\s*[|–—]\s*/);
      const name = pipeSplit[0]?.trim() || line;
      const techPart = pipeSplit.slice(1).join(', ');
      const tech = techPart
        ? techPart.split(/[,/]+/).map((t) => t.trim()).filter((t) => t && !/^https?:/i.test(t))
        : [];
      const urls = line.match(URL_RE) || [];
      const github = urls.find((u) => /github\.com/i.test(u)) || null;
      const live = urls.find((u) => !/github\.com/i.test(u)) || null;
      current = {
        name,
        description: null,
        tech,
        links: { github, live, other: null },
      };
    } else {
      current.description = current.description ? `${current.description} ${line}` : line;
    }
  }
  if (current) projects.push(current);
  return projects;
}

function parseCertificationsLines(lines) {
  return lines
    .map(stripBullet)
    .filter(Boolean)
    .map((line) => {
      const urlMatch = line.match(URL_RE);
      const cleanLine = urlMatch ? line.replace(urlMatch[0], '').trim() : line;
      const parts = cleanLine.split(/\s*[|\-–—]\s*/).map((s) => s.trim()).filter(Boolean);
      return {
        name: parts[0] || cleanLine,
        issuer: parts[1] || null,
        date: parts[2] || null,
        url: urlMatch?.[0] || null,
      };
    });
}

/**
 * Deterministic heuristic resume parser used when GEMINI_API_KEY is absent or LLM fails.
 */
export function parseResumeFallback(resumeText) {
  const lines = (resumeText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const headerLines = [];
  const sections = {
    about: [],
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    achievements: [],
  };

  let activeSection = null;
  for (const line of lines) {
    const detected = detectSectionKey(line);
    if (detected) {
      activeSection = detected;
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      sections[activeSection].push(line);
    }
  }

  const headerText = headerLines.slice(0, 8).join('\n');
  const fullText = resumeText || '';

  const email = (headerText.match(EMAIL_RE) || fullText.match(EMAIL_RE))?.[0] || null;
  const phone = (headerText.match(PHONE_RE) || fullText.match(PHONE_RE))?.[0] || null;
  const linkedin = (headerText.match(LINKEDIN_RE) || fullText.match(LINKEDIN_RE))?.[0] || null;
  const github = (headerText.match(GITHUB_RE) || fullText.match(GITHUB_RE))?.[0] || null;

  const allUrls = Array.from(new Set(headerText.match(URL_RE) || []));
  const website = allUrls.find((u) => !/linkedin\.com|github\.com/i.test(u)) || null;

  // Name & headline from first non-contact header lines
  const nonContactHeader = headerLines.filter(
    (l) => !EMAIL_RE.test(l) && !PHONE_RE.test(l) && !/linkedin\.com|github\.com|https?:\/\//i.test(l)
  );
  const name = nonContactHeader[0] || null;
  const headline = nonContactHeader[1] && nonContactHeader[1].length <= 80 ? nonContactHeader[1] : null;

  const about = sections.about.length > 0 ? sections.about.map(stripBullet).join(' ') : null;

  return normalizeProfile({
    name,
    headline,
    about,
    email,
    phone,
    location: null,
    links: {
      linkedin,
      github,
      website,
      other: [],
    },
    education: parseEducationLines(sections.education),
    experience: parseExperienceLines(sections.experience),
    skills: parseSkillsLines(sections.skills),
    projects: parseProjectsLines(sections.projects),
    certifications: parseCertificationsLines(sections.certifications),
    achievements: sections.achievements.map(stripBullet).filter(Boolean),
  });
}

