import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { UploadedAttachment } from '../types/quiz';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_TXT_BYTES = 1 * 1024 * 1024; // 1 MB
const MAX_PDF_BYTES = 6 * 1024 * 1024; // 6 MB
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;
  const maxPages = Math.min(pdf.numPages, 25);
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    if (strings.length > 0) {
      pageTexts.push(strings.join(' '));
    }
  }

  return pageTexts.join('\n\n').trim();
}

export async function parseStudyFile(file: File): Promise<UploadedAttachment> {
  const lowerName = file.name.toLowerCase();
  const isTxt = file.type === 'text/plain' || lowerName.endsWith('.txt');
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
  const isImage = IMAGE_MIME_TYPES.has(file.type);

  if (!isTxt && !isPdf && !isImage) {
    throw new Error(
      `Unsupported file "${file.name}". Upload a .txt, .pdf, or PNG/JPG/WEBP image.`
    );
  }

  if (file.size === 0) {
    throw new Error(`"${file.name}" appears to be empty.`);
  }

  const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  if (isTxt) {
    if (file.size > MAX_TXT_BYTES) {
      throw new Error(`Text file "${file.name}" exceeds the 1 MB size limit.`);
    }
    const text = (await file.text()).trim();
    if (!text) {
      throw new Error(`Text file "${file.name}" contains no readable text.`);
    }
    return {
      id,
      name: file.name,
      mimeType: 'text/plain',
      size: file.size,
      kind: 'txt',
      extractedText: text.slice(0, 40000),
    };
  }

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error(`PDF "${file.name}" exceeds the 6 MB limit.`);
    }
    const buffer = await file.arrayBuffer();
    const bufferCopy = buffer.slice(0);
    let extractedText = '';
    try {
      extractedText = await extractPdfText(buffer);
    } catch (err) {
      console.warn('Local PDF text extraction skipped, falling back to Gemini PDF parsing:', err);
    }

    const base64Data = arrayBufferToBase64(bufferCopy);
    return {
      id,
      name: file.name,
      mimeType: 'application/pdf',
      size: file.size,
      kind: 'pdf',
      extractedText: extractedText ? extractedText.slice(0, 40000) : undefined,
      base64Data,
    };
  }

  // Image
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`Image "${file.name}" exceeds the 5 MB limit.`);
  }
  const buffer = await file.arrayBuffer();
  const base64Data = arrayBufferToBase64(buffer);
  const previewUrl = URL.createObjectURL(file);

  return {
    id,
    name: file.name,
    mimeType: file.type,
    size: file.size,
    kind: 'image',
    base64Data,
    previewUrl,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
