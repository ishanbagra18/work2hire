import { z } from 'zod';

export const MAX_RESUME_SIZE_MB = Number(process.env.MAX_RESUME_SIZE_MB || 5);
export const MAX_RESUME_SIZE_BYTES = MAX_RESUME_SIZE_MB * 1024 * 1024;

export class AppError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Validates an uploaded file (multer memoryStorage or diskStorage buffer)
 * as a non-empty, size-bounded PDF with %PDF magic bytes.
 */
export function validatePdfFile(file, buffer) {
  if (!file) {
    throw new AppError(400, 'NO_FILE', 'Please upload a PDF resume file.');
  }

  const size = typeof file.size === 'number' ? file.size : (buffer ? buffer.length : 0);
  if (size === 0 || !buffer || buffer.length === 0) {
    throw new AppError(400, 'EMPTY_FILE', 'The uploaded file is empty (0 bytes). Please upload a valid PDF resume.');
  }

  if (size > MAX_RESUME_SIZE_BYTES) {
    throw new AppError(
      413,
      'FILE_TOO_LARGE',
      `File exceeds the ${MAX_RESUME_SIZE_MB} MB limit. Please upload a smaller PDF.`
    );
  }

  const mime = (file.mimetype || '').toLowerCase();
  const name = (file.originalname || '').toLowerCase();
  const isPdfMimeOrExt = mime === 'application/pdf' || mime === 'application/x-pdf' || name.endsWith('.pdf');

  // Check %PDF magic bytes (allow leading whitespace/BOM up to 16 bytes just in case)
  const headerSlice = buffer.subarray(0, 16).toString('ascii');
  const hasPdfMagic = headerSlice.includes('%PDF-');

  if (!isPdfMimeOrExt || !hasPdfMagic) {
    throw new AppError(
      400,
      'INVALID_FILE_TYPE',
      'Only valid PDF files are supported. Please upload a .pdf resume.'
    );
  }
}

export const OtherLinkSchema = z.object({
  label: z.string().trim().min(1),
  url: z.string().trim().min(1),
});

export const EducationItemSchema = z.object({
  institution: z.string().trim().nullable().default(null),
  degree: z.string().trim().nullable().default(null),
  field: z.string().trim().nullable().default(null),
  startDate: z.string().trim().nullable().default(null),
  endDate: z.string().trim().nullable().default(null),
  grade: z.string().trim().nullable().default(null),
  highlights: z.array(z.string().trim()).default([]),
});

export const ExperienceItemSchema = z.object({
  type: z.enum(['job', 'internship']).default('job'),
  role: z.string().trim().nullable().default(null),
  company: z.string().trim().nullable().default(null),
  location: z.string().trim().nullable().default(null),
  startDate: z.string().trim().nullable().default(null),
  endDate: z.string().trim().nullable().default(null),
  bullets: z.array(z.string().trim()).default([]),
});

export const SkillGroupSchema = z.object({
  category: z.string().trim().default('Skills'),
  items: z.array(z.string().trim()).default([]),
});

export const ProjectItemSchema = z.object({
  name: z.string().trim().nullable().default(null),
  description: z.string().trim().nullable().default(null),
  tech: z.array(z.string().trim()).default([]),
  links: z.object({
    github: z.string().trim().nullable().default(null),
    live: z.string().trim().nullable().default(null),
    other: z.string().trim().nullable().default(null),
  }).default({ github: null, live: null, other: null }),
});

export const CertificationItemSchema = z.object({
  name: z.string().trim().nullable().default(null),
  issuer: z.string().trim().nullable().default(null),
  date: z.string().trim().nullable().default(null),
  url: z.string().trim().nullable().default(null),
});

export const ProfileSchema = z.object({
  name: z.string().trim().nullable().default(null),
  headline: z.string().trim().nullable().default(null),
  about: z.string().trim().nullable().default(null),
  email: z.string().trim().nullable().default(null),
  phone: z.string().trim().nullable().default(null),
  location: z.string().trim().nullable().default(null),
  links: z.object({
    linkedin: z.string().trim().nullable().default(null),
    github: z.string().trim().nullable().default(null),
    website: z.string().trim().nullable().default(null),
    other: z.array(OtherLinkSchema).default([]),
  }).default({ linkedin: null, github: null, website: null, other: [] }),
  education: z.array(EducationItemSchema).default([]),
  experience: z.array(ExperienceItemSchema).default([]),
  skills: z.array(SkillGroupSchema).default([]),
  projects: z.array(ProjectItemSchema).default([]),
  certifications: z.array(CertificationItemSchema).default([]),
  achievements: z.array(z.string().trim()).default([]),
});

const cleanStr = (val) => {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'n/a' || trimmed.toLowerCase() === 'undefined') {
    return null;
  }
  return trimmed;
};

const cleanUrl = (val) => {
  const s = cleanStr(val);
  if (!s) return null;
  if (/^https?:\/\//i.test(s) || /^mailto:/i.test(s)) return s;
  if (/^(www\.|github\.com|linkedin\.com|[a-z0-9-]+\.[a-z]{2,})/i.test(s)) {
    return `https://${s}`;
  }
  return null;
};

const cleanStringArray = (arr) => {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const s = cleanStr(typeof item === 'string' ? item : String(item ?? ''));
    if (s && !seen.has(s.toLowerCase())) {
      seen.add(s.toLowerCase());
      out.push(s);
    }
  }
  return out;
};

/**
 * Sanitizes and validates raw extracted profile JSON against ProfileSchema.
 */
export function normalizeProfile(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};

  const rawLinks = input.links && typeof input.links === 'object' ? input.links : {};
  const otherLinks = Array.isArray(rawLinks.other)
    ? rawLinks.other
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const url = cleanUrl(item.url);
          const label = cleanStr(item.label) || 'Link';
          return url ? { label, url } : null;
        })
        .filter(Boolean)
    : [];

  const education = Array.isArray(input.education)
    ? input.education
        .map((edu) => {
          if (!edu || typeof edu !== 'object') return null;
          const item = {
            institution: cleanStr(edu.institution),
            degree: cleanStr(edu.degree),
            field: cleanStr(edu.field),
            startDate: cleanStr(edu.startDate),
            endDate: cleanStr(edu.endDate),
            grade: cleanStr(edu.grade),
            highlights: cleanStringArray(edu.highlights),
          };
          return item.institution || item.degree || item.field ? item : null;
        })
        .filter(Boolean)
    : [];

  const experience = Array.isArray(input.experience)
    ? input.experience
        .map((exp) => {
          if (!exp || typeof exp !== 'object') return null;
          const role = cleanStr(exp.role);
          const company = cleanStr(exp.company);
          const rawType = cleanStr(exp.type)?.toLowerCase();
          const inferredIntern = /intern|trainee|co-op|apprentice/i.test(`${role || ''} ${company || ''}`);
          const type = rawType === 'internship' || inferredIntern ? 'internship' : 'job';
          const bullets = cleanStringArray(exp.bullets);
          if (!role && !company && bullets.length === 0) return null;
          return {
            type,
            role,
            company,
            location: cleanStr(exp.location),
            startDate: cleanStr(exp.startDate),
            endDate: cleanStr(exp.endDate),
            bullets,
          };
        })
        .filter(Boolean)
    : [];

  const skills = Array.isArray(input.skills)
    ? input.skills
        .map((group) => {
          if (typeof group === 'string') {
            const s = cleanStr(group);
            return s ? { category: 'Skills', items: [s] } : null;
          }
          if (!group || typeof group !== 'object') return null;
          const category = cleanStr(group.category) || 'Skills';
          const items = cleanStringArray(group.items);
          return items.length > 0 ? { category, items } : null;
        })
        .filter(Boolean)
    : [];

  const projects = Array.isArray(input.projects)
    ? input.projects
        .map((proj) => {
          if (!proj || typeof proj !== 'object') return null;
          const name = cleanStr(proj.name);
          const description = cleanStr(proj.description);
          const tech = cleanStringArray(proj.tech);
          const pLinks = proj.links && typeof proj.links === 'object' ? proj.links : {};
          if (!name && !description) return null;
          return {
            name,
            description,
            tech,
            links: {
              github: cleanUrl(pLinks.github),
              live: cleanUrl(pLinks.live),
              other: cleanUrl(pLinks.other),
            },
          };
        })
        .filter(Boolean)
    : [];

  const certifications = Array.isArray(input.certifications)
    ? input.certifications
        .map((cert) => {
          if (!cert || typeof cert !== 'object') return null;
          const name = cleanStr(cert.name);
          const issuer = cleanStr(cert.issuer);
          if (!name && !issuer) return null;
          return {
            name,
            issuer,
            date: cleanStr(cert.date),
            url: cleanUrl(cert.url),
          };
        })
        .filter(Boolean)
    : [];

  const normalized = {
    name: cleanStr(input.name),
    headline: cleanStr(input.headline),
    about: cleanStr(input.about || input.summary),
    email: cleanStr(input.email),
    phone: cleanStr(input.phone),
    location: cleanStr(input.location),
    links: {
      linkedin: cleanUrl(rawLinks.linkedin),
      github: cleanUrl(rawLinks.github),
      website: cleanUrl(rawLinks.website),
      other: otherLinks,
    },
    education,
    experience,
    skills,
    projects,
    certifications,
    achievements: cleanStringArray(input.achievements),
  };

  return ProfileSchema.parse(normalized);
}

