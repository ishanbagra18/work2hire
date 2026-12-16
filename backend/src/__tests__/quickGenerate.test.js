import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validatePdfFile, normalizeProfile, AppError } from '../utils/validators.js';
import { parseResumeFallback } from '../services/fallbackParser.js';
import { buildStaticPortfolioHtml } from '../services/staticSiteBuilder.js';
import { parseAndRepairJson } from '../services/llmExtractor.js';

// Mock pdf-parse & llmExtractor for endpoint integration tests
vi.mock('../services/resumeParser.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    extractTextFromPdf: vi.fn(),
  };
});

vi.mock('../services/llmExtractor.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    extractProfileWithLLM: vi.fn(),
  };
});

import { generateQuickPortfolio } from '../controllers/resumeController.js';
import { extractTextFromPdf } from '../services/resumeParser.js';
import { extractProfileWithLLM } from '../services/llmExtractor.js';

const SAMPLE_RESUME_TEXT = `Alex Sharma
Full-Stack Software Engineer
alex.sharma@example.com | +91-9876543210 | linkedin.com/in/alex-sharma | github.com/alex-sharma

Summary
Final-year Computer Science student focused on building reliable web applications and REST APIs.

Education
National Institute of Technology, Jaipur | 2022 - 2026
B.Tech in Computer Science and Engineering
CGPA: 8.9/10

Experience
Software Engineering Intern | CloudScale Systems | May 2025 - Jul 2025
- Built a Node.js webhook ingestion pipeline reducing processing latency by 35%.
- Wrote unit and integration tests using Vitest and Supertest.

Skills
Languages: JavaScript, TypeScript, Python, SQL
Frameworks: React, Node.js, Express, Tailwind CSS
Tools: Git, Docker, PostgreSQL

Projects
ResumeFlow | React, Express, Gemini API | https://github.com/alex-sharma/resumeflow
- Automated PDF resume parsing and static portfolio generation without manual forms.

Certifications
AWS Certified Cloud Practitioner - Amazon Web Services - 2025

Achievements
- Winner, Smart Campus Hackathon 2025 among 120 teams.
`;

describe('File Validation (validatePdfFile)', () => {
  it('rejects missing file', () => {
    expect(() => validatePdfFile(null, null)).toThrow(AppError);
  });

  it('rejects zero-byte file', () => {
    const file = { originalname: 'empty.pdf', mimetype: 'application/pdf', size: 0 };
    expect(() => validatePdfFile(file, Buffer.alloc(0))).toThrow(/empty/i);
  });

  it('rejects oversize file (> 5MB)', () => {
    const bigSize = 6 * 1024 * 1024;
    const file = { originalname: 'big.pdf', mimetype: 'application/pdf', size: bigSize };
    expect(() => validatePdfFile(file, Buffer.from('%PDF-1.4'))).toThrow(/limit/i);
  });

  it('rejects spoofed .pdf without %PDF magic bytes', () => {
    const buf = Buffer.from('Not a real PDF file');
    const file = { originalname: 'fake.pdf', mimetype: 'application/pdf', size: buf.length };
    expect(() => validatePdfFile(file, buf)).toThrow(/PDF/i);
  });

  it('accepts valid PDF buffer with %PDF- magic bytes', () => {
    const buf = Buffer.from('%PDF-1.4\n%Valid header');
    const file = { originalname: 'resume.pdf', mimetype: 'application/pdf', size: buf.length };
    expect(() => validatePdfFile(file, buf)).not.toThrow();
  });
});

describe('Schema Validation & Normalization', () => {
  it('normalizes missing/null fields without inventing data', () => {
    const profile = normalizeProfile({
      name: '  Alex Sharma  ',
      headline: 'undefined',
      about: 'N/A',
      skills: [
        { category: 'Languages', items: ['JavaScript', 'javascript', ''] },
      ],
      experience: [
        { role: 'Backend Intern', company: 'Acme', bullets: ['Built APIs'] },
      ],
    });

    expect(profile.name).toBe('Alex Sharma');
    expect(profile.headline).toBeNull();
    expect(profile.about).toBeNull();
    expect(profile.skills[0].items).toEqual(['JavaScript']);
    expect(profile.experience[0].type).toBe('internship');
    expect(profile.projects).toEqual([]);
  });

  it('repairs markdown-fenced JSON from LLM', () => {
    const raw = '```json\n{"name":"Alex Sharma","skills":[]}\n```';
    expect(parseAndRepairJson(raw)).toEqual({ name: 'Alex Sharma', skills: [] });
  });
});

describe('Fallback Heuristic Parser', () => {
  it('extracts contact info, education, experience, skills, projects, certs, and achievements', () => {
    const profile = parseResumeFallback(SAMPLE_RESUME_TEXT);

    expect(profile.name).toBe('Alex Sharma');
    expect(profile.email).toBe('alex.sharma@example.com');
    expect(profile.links.linkedin).toContain('linkedin.com/in/alex-sharma');
    expect(profile.links.github).toContain('github.com/alex-sharma');
    expect(profile.about).toContain('Computer Science student');
    expect(profile.education.length).toBeGreaterThan(0);
    expect(profile.experience.length).toBeGreaterThan(0);
    expect(profile.experience[0].type).toBe('internship');
    expect(profile.skills.length).toBeGreaterThanOrEqual(2);
    expect(profile.projects.length).toBeGreaterThan(0);
    expect(profile.certifications.length).toBe(1);
    expect(profile.achievements.length).toBe(1);
  });
});

describe('Static Site Builder (Empty Section Handling & Escaping)', () => {
  it('omits empty sections and nav links, and escapes HTML', () => {
    const html = buildStaticPortfolioHtml({
      name: 'Alex <script>alert(1)</script>',
      headline: 'Developer',
      about: null,
      email: 'alex@example.com',
      links: { linkedin: null, github: null, website: null, other: [] },
      education: [],
      experience: [],
      skills: [],
      projects: [],
      certifications: [],
      achievements: [],
    });

    expect(html).toContain('Alex &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('id="about"');
    expect(html).not.toContain('id="projects"');
    expect(html).not.toContain('id="certifications"');
    expect(html).not.toContain('href="#projects"');
    expect(html).toContain('id="contact"');
  });
});

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('POST /api/resume/generate (generateQuickPortfolio)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('passes AppError(400, NO_FILE) to next when no file is attached', async () => {
    const req = { file: undefined };
    const res = createMockRes();
    const next = vi.fn();

    await generateQuickPortfolio(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('NO_FILE');
  });

  it('passes AppError(400, INVALID_FILE_TYPE) to next for non-PDF upload', async () => {
    const buffer = Buffer.from('plain text resume');
    const req = {
      file: { originalname: 'resume.txt', mimetype: 'text/plain', size: buffer.length, buffer },
    };
    const res = createMockRes();
    const next = vi.fn();

    await generateQuickPortfolio(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('INVALID_FILE_TYPE');
  });

  it('returns LLM-extracted profile when LLM succeeds', async () => {
    extractTextFromPdf.mockResolvedValue(SAMPLE_RESUME_TEXT);
    extractProfileWithLLM.mockResolvedValue({
      model: 'gemini-2.5-flash',
      profile: normalizeProfile({
        name: 'Alex Sharma',
        headline: 'Full-Stack Software Engineer',
        email: 'alex.sharma@example.com',
      }),
    });

    const buffer = Buffer.from('%PDF-1.4\n%fake-pdf-body');
    const req = {
      file: { originalname: 'alex.pdf', mimetype: 'application/pdf', size: buffer.length, buffer },
    };
    const res = createMockRes();
    const next = vi.fn();

    await generateQuickPortfolio(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.meta.parser).toBe('llm');
    expect(res.body.profile.name).toBe('Alex Sharma');
  });

  it('falls back to deterministic parser when LLM fails', async () => {
    extractTextFromPdf.mockResolvedValue(SAMPLE_RESUME_TEXT);
    extractProfileWithLLM.mockRejectedValue(new Error('GEMINI_API_KEY_MISSING'));

    const buffer = Buffer.from('%PDF-1.4\n%fake-pdf-body');
    const req = {
      file: { originalname: 'alex.pdf', mimetype: 'application/pdf', size: buffer.length, buffer },
    };
    const res = createMockRes();
    const next = vi.fn();

    await generateQuickPortfolio(req, res, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.meta.parser).toBe('fallback');
    expect(res.body.profile.name).toBe('Alex Sharma');
    expect(res.body.profile.email).toBe('alex.sharma@example.com');
  });
});
