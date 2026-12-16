import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import { AppError } from '../utils/validators.js';

const MIN_MEANINGFUL_CHARS = 30;

/**
 * Safely deletes a temporary file on disk.
 */
export function safeUnlink(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Failed to unlink file:', filePath, err.message);
    }
  }
}

/**
 * Extracts plain text from a PDF buffer using pdf-parse v2.
 * Throws structured AppError for corrupt, encrypted, or scanned/image-only PDFs.
 */
export async function extractTextFromPdf(buffer) {
  let parser = null;
  try {
    parser = new PDFParse({ data: buffer });
    const pdfResult = await parser.getText();
    const rawText = pdfResult?.text || '';

    const nonWhitespaceCount = rawText.replace(/\s+/g, '').length;
    if (nonWhitespaceCount < MIN_MEANINGFUL_CHARS) {
      throw new AppError(
        422,
        'SCANNED_OR_EMPTY_PDF',
        'No extractable text was found in this PDF. It appears to be scanned or image-only—please upload a text-based PDF resume.'
      );
    }

    return rawText;
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    const msg = (err?.message || '').toLowerCase();
    if (msg.includes('password') || msg.includes('encrypted')) {
      throw new AppError(
        422,
        'ENCRYPTED_PDF',
        'This PDF is password-protected or encrypted. Please upload an unlocked PDF resume.'
      );
    }

    throw new AppError(
      422,
      'CORRUPT_PDF',
      'Unable to read this PDF file. It may be corrupted or use an unsupported PDF structure.'
    );
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      try {
        await parser.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

