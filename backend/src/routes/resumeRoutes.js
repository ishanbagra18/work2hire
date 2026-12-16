import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { parseResume, checkAtsScore, generateQuickPortfolio } from '../controllers/resumeController.js';
import { optionalAuth } from '../middleware/auth.js';
import { aiUserRateLimiter } from '../middleware/rateLimiter.js';
import { MAX_RESUME_SIZE_BYTES } from '../utils/validators.js';

const router = express.Router();

// Uploads folder auto-create karein agar nahi bana hai taaki multer error na de
const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({ dest: uploadDir });
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_SIZE_BYTES },
});

// Route: POST /api/resume/generate (Public Quick Generate: PDF -> Structured Profile JSON)
router.post('/generate', memoryUpload.single('resume'), generateQuickPortfolio);

// Route: POST /api/resume/autofill (AI Powered Resume Parsing)
router.post('/autofill', optionalAuth, aiUserRateLimiter, upload.single('resume'), parseResume);

// Route: POST /api/resume/ats-check (AI Powered ATS Audit)
router.post('/ats-check', optionalAuth, aiUserRateLimiter, upload.single('resume'), checkAtsScore);

export default router;