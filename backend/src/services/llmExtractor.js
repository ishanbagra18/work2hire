import { GoogleGenAI } from '@google/genai';
import { normalizeProfile } from '../utils/validators.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || 25000);

const EXTRACTION_SYSTEM_RULES = `You are a strict, high-precision resume-to-JSON extractor.
Rules:
1. Return ONLY valid JSON matching the exact schema below. Do not include markdown fences or commentary.
2. Use null for missing scalar fields and [] for missing arrays.
3. NEVER invent, guess, or infer employers, job titles, dates, links, metrics, descriptions, or skills that are not explicitly present in the resume text.
4. Keep the original wording of bullet points and descriptions as written in the resume.
5. For experience[].type, use "internship" if the role or context clearly indicates an internship, trainee, or co-op; otherwise use "job".
6. Group skills logically by category (e.g., "Languages", "Frameworks", "Tools", "Databases") if categories are evident, or use "Technical Skills" / "Skills".
7. Only populate links (linkedin, github, website, other) if explicit URLs or handles appear in the text.`;

const SCHEMA_TEMPLATE = `{
  "name": "string | null",
  "headline": "string | null",
  "about": "string | null",
  "email": "string | null",
  "phone": "string | null",
  "location": "string | null",
  "links": {
    "linkedin": "string | null",
    "github": "string | null",
    "website": "string | null",
    "other": [{ "label": "string", "url": "string" }]
  },
  "education": [
    {
      "institution": "string | null",
      "degree": "string | null",
      "field": "string | null",
      "startDate": "string | null",
      "endDate": "string | null",
      "grade": "string | null",
      "highlights": ["string"]
    }
  ],
  "experience": [
    {
      "type": "job | internship",
      "role": "string | null",
      "company": "string | null",
      "location": "string | null",
      "startDate": "string | null",
      "endDate": "string | null",
      "bullets": ["string"]
    }
  ],
  "skills": [
    {
      "category": "string",
      "items": ["string"]
    }
  ],
  "projects": [
    {
      "name": "string | null",
      "description": "string | null",
      "tech": ["string"],
      "links": {
        "github": "string | null",
        "live": "string | null",
        "other": "string | null"
      }
    }
  ],
  "certifications": [
    {
      "name": "string | null",
      "issuer": "string | null",
      "date": "string | null",
      "url": "string | null"
    }
  ],
  "achievements": ["string"]
}`;

/**
 * Attempts to repair and parse JSON returned by an LLM (e.g. stripping markdown fences).
 */
export function parseAndRepairJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty LLM response');
  }

  let cleaned = rawText.trim();
  // Strip ```json ... ``` or ``` ... ```
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Attempt to extract outermost JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = cleaned.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error('Malformed JSON in LLM response');
  }
}

async function withTimeout(promise, ms) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`LLM request timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extracts structured portfolio profile from resume text using Gemini.
 * Retries once on transient error or malformed JSON.
 */
export async function extractProfileWithLLM(resumeText, options = {}) {
  const apiKey = (options.apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const model = (options.model ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const client = options.client ?? new GoogleGenAI({ apiKey });

  const prompt = `${EXTRACTION_SYSTEM_RULES}

Target JSON Schema:
${SCHEMA_TEMPLATE}

Resume Text:
"""
${resumeText.slice(0, 30000)}
"""`;

  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await withTimeout(
        client.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
        timeoutMs
      );

      const rawJson = parseAndRepairJson(response?.text);
      const profile = normalizeProfile(rawJson);
      return { profile, model };
    } catch (err) {
      lastError = err;
      const msg = (err?.message || '').toLowerCase();
      // Do not retry on auth/permission errors
      if (msg.includes('permission_denied') || msg.includes('403') || msg.includes('api_key_invalid')) {
        break;
      }
    }
  }

  throw lastError || new Error('LLM extraction failed');
}

