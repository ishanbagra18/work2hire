import fs from 'fs';
import mammoth from 'mammoth';
import { GoogleGenAI, Type } from '@google/genai';
import { PDFParse } from 'pdf-parse'; // v2 API: named class export, not a default function
import { validatePdfFile } from '../utils/validators.js';
import { extractTextFromPdf } from '../services/resumeParser.js';
import { extractProfileWithLLM } from '../services/llmExtractor.js';
import { parseResumeFallback } from '../services/fallbackParser.js';

// Dynamic AI client getter to ensure runtime process.env evaluation
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('GEMINI_API_KEY environment variable is missing on the server. Please add GEMINI_API_KEY in your Render Environment Variables.');
  }
  return new GoogleGenAI({ apiKey: apiKey.trim() });
};

// Clean error formatter
const formatErrorMessage = (error) => {
  let msg = error.message || 'An error occurred during resume processing.';
  try {
    const parsed = JSON.parse(msg);
    if (parsed.error && parsed.error.message) {
      msg = parsed.error.message;
    }
  } catch (e) {
    // Not JSON string
  }

  if (msg.includes('PERMISSION_DENIED') || msg.includes('403') || msg.includes('denied access') || msg.includes('denied')) {
    return 'Google Gemini API Key Error: The GEMINI_API_KEY set on your Render server is invalid, revoked, or denied access by Google. Please update GEMINI_API_KEY in your Render Dashboard with a fresh key from Google AI Studio (aistudio.google.com).';
  }
  if (msg.includes('UNAVAILABLE') || msg.includes('503') || msg.includes('high demand')) {
    return 'Gemini AI service is currently experiencing high demand. Please try scanning again in a few seconds.';
  }
  if (msg.includes('Invalid PDF structure') || msg.includes('InvalidPDFException') || msg.includes('pdf-parse')) {
    return 'The uploaded PDF file is corrupt or unreadable. Please re-export or upload a valid PDF or DOCX resume.';
  }
  return msg;
};

// Robust helper to try candidate models with a 15s timeout per attempt
const withTimeout = (promise, ms = 15000) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Gemini request timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

const generateGeminiContent = async (params) => {
  const ai = getAiClient();
  const preferred = (process.env.GEMINI_MODEL || '').trim();
  const modelCandidates = Array.from(
    new Set([preferred, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.6-flash'].filter(Boolean))
  );
  let lastErr = null;
  for (const model of modelCandidates) {
    try {
      return await withTimeout(
        ai.models.generateContent({
          ...params,
          model
        }),
        15000
      );
    } catch (err) {
      lastErr = err;
      console.warn(`Model ${model} failed: (${err.message})`);
      if (err.message.includes('PERMISSION_DENIED') || err.message.includes('403') || err.message.includes('denied access')) {
        break; // Stop fallback loop immediately if API key itself is denied
      }
    }
  }
  throw lastErr;
};

// Helper to clean up uploaded file safely
const safeUnlink = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Failed to unlink file:', filePath, err);
    }
  }
};

// Helper to check if file is PDF or DOCX based on mimetype or filename extension
const getFileFormat = (file) => {
  const fileType = (file.mimetype || '').toLowerCase();
  const filename = (file.originalname || '').toLowerCase();

  if (fileType === 'application/pdf' || filename.endsWith('.pdf')) {
    return 'pdf';
  }
  if (
    fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileType === 'application/msword' ||
    fileType === 'application/x-zip-compressed' ||
    fileType === 'application/octet-stream' && (filename.endsWith('.docx') || filename.endsWith('.doc')) ||
    filename.endsWith('.docx') ||
    filename.endsWith('.doc')
  ) {
    return 'docx';
  }
  return null;
};

export const parseResume = async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    filePath = req.file.path;
    const format = getFileFormat(req.file);
    let extractedText = '';

    if (format === 'pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      const pdfResult = await parser.getText();
      await parser.destroy();
      extractedText = pdfResult.text;
    } else if (format === 'docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else {
      return res.status(400).json({ error: 'Unsupported file format. Please upload a PDF or DOCX file.' });
    }

    // Clean up temporary file immediately after text extraction
    safeUnlink(filePath);
    filePath = null;

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ error: 'Could not extract text from the file. Please ensure it is not scanned/empty.' });
    }

    // Extract structured profile using unified LLM extractor with deterministic fallback
    let profile;
    try {
      const llmRes = await extractProfileWithLLM(extractedText, { timeoutMs: 15000 });
      profile = llmRes.profile;
    } catch (llmErr) {
      console.warn('[Autofill] Falling back to heuristic parser:', llmErr?.message);
      profile = parseResumeFallback(extractedText);
    }

    const githubMatch = (profile.links?.github || '').match(/github\.com\/([^/?#]+)/i);
    const firstEdu = profile.education?.[0] || {};

    const parsedData = {
      personalInfo: {
        full_name: profile.name || '',
        email_id: profile.email || '',
        age: null,
        address: profile.location || '',
        main_title: profile.headline || '',
      },
      about: {
        about_paragraph: profile.about || '',
        college_name: firstEdu.institution || '',
        course_name: firstEdu.degree || '',
        specialization_course_name: firstEdu.field || '',
        github_username: githubMatch?.[1] || '',
        leetcode_username: '',
      },
      techStacks: (profile.skills || []).flatMap((group) =>
        (group.items || []).map((name) => ({ name, category: group.category || 'Skills' }))
      ),
      projects: (profile.projects || []).map((p) => ({
        project_name: p.name || '',
        project_tech_stack: (p.tech || []).join(', '),
        project_desc: p.description || '',
        project_github_link: p.links?.github || p.links?.live || '',
      })),
      experience: (profile.experience || []).map((exp) => ({
        role: exp.role || '',
        company_name: exp.company || '',
        date_of_joining: [exp.startDate, exp.endDate].filter(Boolean).join(' - '),
        work_description: (exp.bullets || []).join('\n'),
      })),
      certifications: (profile.certifications || []).map((c) => ({
        certification_name: c.name || '',
        issuing_organization: c.issuer || '',
        credential_url: c.url || '',
      })),
    };

    return res.status(200).json({ success: true, data: parsedData });

  } catch (error) {
    console.error('Error parsing resume:', error);
    const userMsg = formatErrorMessage(error);
    return res.status(500).json({ error: userMsg });
  } finally {
    safeUnlink(filePath);
  }
};







/* ---------------- ATS SCORE CHECKER ---------------- */
export const checkAtsScore = async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded' });
    }

    filePath = req.file.path;
    const format = getFileFormat(req.file);
    let extractedText = '';

    if (format === 'pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const parser = new PDFParse({ data: dataBuffer });
      const pdfResult = await parser.getText();
      await parser.destroy();
      extractedText = pdfResult.text;
    } else if (format === 'docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else {
      return res.status(400).json({ error: 'Unsupported file format. Please upload a PDF or DOCX file.' });
    }

    // Clean up temporary file immediately after text extraction
    safeUnlink(filePath);
    filePath = null;

    if (!extractedText || extractedText.trim() === '') {
      return res.status(400).json({ error: 'Could not extract text from the file. Please ensure it is not an image-only PDF.' });
    }

    // Prompt Gemini for ATS Evaluation
    const prompt = `Analyze the following resume text for ATS (Applicant Tracking System) compatibility, formatting, and content quality. Provide detailed points highlighting mistakes and actionable improvements:
    1. atsScore: overall rating (integer 0-100)
    2. formattingScore: rating for layout, standard fonts, sections clarity (integer 0-100)
    3. contentScore: rating for keywords count, metrics, spelling, phrasing (integer 0-100)
    4. summary: high-level evaluation summary
    5. mistakes: list of specific errors/mistakes found (e.g. use of progress bars, multi-column layout issues, vague project summaries, missing contact details, typos, weak verbs)
    6. improvements: list of recommendations/improvements to boost score
    7. missingKeywords: list of keywords/skills that should be added to rank better in search filters

    Resume Text:
    ${extractedText}`;

    let parsedData;
    try {
      const response = await generateGeminiContent({
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: ['atsScore', 'formattingScore', 'contentScore', 'summary', 'mistakes', 'improvements', 'missingKeywords'],
            properties: {
              atsScore: { type: Type.INTEGER },
              formattingScore: { type: Type.INTEGER },
              contentScore: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              mistakes: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      parsedData = JSON.parse(response.text);
    } catch (aiErr) {
      console.warn('[ATS Check] Gemini unavailable, using deterministic ATS audit:', aiErr?.message);
      const lower = extractedText.toLowerCase();
      const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(extractedText);
      const hasPhone = /\d{7,}/.test(extractedText);
      const hasMetrics = /\d+%|\$\d+|\d+\+/.test(extractedText);
      const sections = ['education', 'experience', 'skills', 'projects'].filter((s) => lower.includes(s));
      const formattingScore = Math.min(95, 55 + sections.length * 10);
      const contentScore = Math.min(95, 50 + (hasEmail ? 10 : 0) + (hasPhone ? 10 : 0) + (hasMetrics ? 15 : 0) + (extractedText.length > 600 ? 10 : 0));
      const atsScore = Math.round((formattingScore + contentScore) / 2);

      const mistakes = [];
      if (!hasEmail) mistakes.push('Missing a clearly formatted email address.');
      if (!hasPhone) mistakes.push('Missing a phone number in the contact header.');
      if (!hasMetrics) mistakes.push('Few quantifiable metrics (%, numbers, impact) detected in bullet points.');
      if (sections.length < 4) mistakes.push('One or more standard headings (Education, Experience, Skills, Projects) were not detected.');

      const improvements = [
        'Start experience and project bullets with strong action verbs and measurable results.',
        'Keep section headings standard (Summary, Education, Experience, Skills, Projects) for ATS parsers.',
      ];

      const candidateKeywords = ['TypeScript', 'Docker', 'CI/CD', 'REST API', 'SQL', 'Git', 'Testing', 'Cloud'];
      const missingKeywords = candidateKeywords.filter((k) => !lower.includes(k.toLowerCase())).slice(0, 5);

      parsedData = {
        atsScore,
        formattingScore,
        contentScore,
        summary: 'Generated using deterministic ATS heuristics because AI scoring was unavailable.',
        mistakes: mistakes.length ? mistakes : ['No critical formatting issues detected.'],
        improvements,
        missingKeywords,
      };
    }

    return res.status(200).json({ success: true, data: parsedData });

  } catch (error) {
    console.error('Error analyzing ATS score:', error);
    const userMsg = formatErrorMessage(error);
    return res.status(500).json({ error: userMsg });
  } finally {
    safeUnlink(filePath);
  }
};

/* ---------------- PUBLIC QUICK GENERATE (ASSIGNMENT PIPELINE) ---------------- */
export const generateQuickPortfolio = async (req, res, next) => {
  try {
    validatePdfFile(req.file, req.file?.buffer);
    const extractedText = await extractTextFromPdf(req.file.buffer);

    let profile;
    let parser = 'llm';
    let model = null;
    let fallbackReason = null;

    try {
      const llmResult = await extractProfileWithLLM(extractedText);
      profile = llmResult.profile;
      model = llmResult.model;
    } catch (llmErr) {
      parser = 'fallback';
      fallbackReason =
        llmErr?.message === 'GEMINI_API_KEY_MISSING'
          ? 'GEMINI_API_KEY is not configured'
          : 'AI extraction unavailable; used deterministic parser';
      console.warn('[QuickGenerate] Falling back to heuristic parser:', llmErr?.message);
      profile = parseResumeFallback(extractedText);
    }

    return res.status(200).json({
      success: true,
      profile,
      meta: {
        parser,
        model,
        fallbackReason,
        extractedChars: extractedText.length,
      },
    });
  } catch (err) {
    return next(err);
  }
};
