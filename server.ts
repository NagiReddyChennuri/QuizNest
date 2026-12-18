import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { GeneratedQuizSchema, type GeneratedQuiz } from './src/types/quiz.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const RAW_ENV_MODEL = process.env.GEMINI_MODEL?.trim() || '';
const GEMINI_MODEL = /^(models\/)?gemini-[a-z0-9.-]+$/i.test(RAW_ENV_MODEL)
  ? RAW_ENV_MODEL.replace(/^models\//i, '')
  : 'gemini-3.5-flash-lite';

const AttachmentInputSchema = z.object({
  name: z.string().min(1).max(255),
  mimeType: z.enum([
    'text/plain',
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
  ]),
  kind: z.enum(['txt', 'pdf', 'image']),
  extractedText: z.string().max(40000).optional(),
  base64Data: z.string().max(11_000_000).optional(),
});

const GenerateQuizRequestSchema = z.object({
  notesText: z.string().max(40000).default(''),
  questionCount: z.union([z.literal(5), z.literal(10), z.literal(15)]).default(5),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).default('Medium'),
  language: z.enum(['English', 'Telugu', 'Hindi']).default('English'),
  weakTopics: z.array(z.string().min(1).max(80)).max(15).optional(),
  previousQuestions: z.array(z.string().max(600)).max(20).optional(),
  attachments: z.array(AttachmentInputSchema).max(4).optional(),
});

const SYSTEM_INSTRUCTION =
  'You are a friendly teacher. Create multiple-choice questions based ONLY on the supplied notes. ' +
  'Each question must have exactly four plausible options and exactly one correct answer. ' +
  'Match the requested difficulty, question count, and language. Cover different topics, avoid duplicates, ' +
  'use simple explanations, and never invent facts. Tag every question with a short topic name. ' +
  'For wrongExplanations, provide an array of 4 strings corresponding to the 4 options: use an empty string "" ' +
  'at correctIndex, and briefly explain why each incorrect option is wrong based on the notes. ' +
  'If the supplied notes do not contain enough grounded facts for the requested number of questions, return fewer questions rather than inventing facts.';

const QUIZ_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Concise, student-friendly quiz title reflecting the study notes.',
    },
    questions: {
      type: 'array',
      description: 'List of grounded multiple-choice questions.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          topic: { type: 'string', description: 'Short 1-4 word topic tag.' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description: 'Exactly 4 distinct plausible answer choices.',
          },
          correctIndex: {
            type: 'integer',
            description: '0-based index (0, 1, 2, or 3) of the single correct option.',
          },
          explanation: {
            type: 'string',
            description: 'Simple explanation referencing the notes for why the correct answer is right.',
          },
          wrongExplanations: {
            type: 'array',
            items: { type: 'string' },
            description:
              'Array of 4 strings: empty string "" at correctIndex, and why each other option is incorrect.',
          },
        },
        required: [
          'question',
          'topic',
          'options',
          'correctIndex',
          'explanation',
          'wrongExplanations',
        ],
      },
    },
  },
  required: ['title', 'questions'],
} as const;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function normalizeQuizPayload(raw: GeneratedQuiz): GeneratedQuiz {
  return {
    title: raw.title.trim(),
    questions: raw.questions.map((q) => {
      const normalizedWrong = [...q.wrongExplanations];
      normalizedWrong[q.correctIndex] = '';
      for (let i = 0; i < 4; i++) {
        if (i !== q.correctIndex && !normalizedWrong[i]?.trim()) {
          normalizedWrong[i] = `This option does not match the facts in your study notes.`;
        }
      }
      return {
        question: q.question.trim(),
        topic: q.topic.trim(),
        options: q.options.map((opt) => opt.trim()),
        correctIndex: q.correctIndex,
        explanation: q.explanation.trim(),
        wrongExplanations: normalizedWrong.map((w, idx) => (idx === q.correctIndex ? '' : w.trim())),
      };
    }),
  };
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('MALFORMED_JSON');
  }
}

async function callGeminiForQuiz(
  ai: GoogleGenAI,
  inputBlocks: Array<Record<string, unknown>>,
  retryHint?: string
): Promise<GeneratedQuiz> {
  const finalBlocks = retryHint
    ? [...inputBlocks, { type: 'text', text: retryHint }]
    : inputBlocks;

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: finalBlocks as never,
    system_instruction: SYSTEM_INSTRUCTION,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: QUIZ_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
    },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('EMPTY_GEMINI_RESPONSE');
  }

  const parsedJson = extractJsonObject(text);
  const validated = GeneratedQuizSchema.parse(parsedJson);
  return normalizeQuizPayload(validated);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, model: GEMINI_MODEL });
  });

  app.post('/api/generate-quiz', async (req: Request, res: Response) => {
    try {
      const parsedReq = GenerateQuizRequestSchema.safeParse(req.body);
      if (!parsedReq.success) {
        res.status(400).json({
          error: 'Invalid quiz request parameters. Please check your notes and settings.',
          code: 'INVALID_REQUEST',
        });
        return;
      }

      const {
        notesText,
        questionCount,
        difficulty,
        language,
        weakTopics,
        previousQuestions,
        attachments = [],
      } = parsedReq.data;

      const combinedTextParts: string[] = [];
      if (notesText.trim()) {
        combinedTextParts.push(notesText.trim());
      }
      for (const att of attachments) {
        if (att.extractedText?.trim()) {
          combinedTextParts.push(`[From ${att.name}]\n${att.extractedText.trim()}`);
        }
      }
      const combinedText = combinedTextParts.join('\n\n');
      const totalWords = countWords(combinedText);
      const hasVisualOrPdfBinary = attachments.some(
        (att) => (att.kind === 'image' || att.kind === 'pdf') && Boolean(att.base64Data)
      );

      if (totalWords < 50 && !hasVisualOrPdfBinary) {
        res.status(400).json({
          error:
            'Please provide at least 50 words of study notes or attach a readable PDF or image.',
          code: 'NOTES_TOO_SHORT',
        });
        return;
      }

      const ai = getGeminiClient();

      const focusSection =
        weakTopics && weakTopics.length > 0
          ? `\nFocus ONLY on these weak topics that the student missed: ${weakTopics.join(', ')}.\n` +
            (previousQuestions && previousQuestions.length > 0
              ? `Do NOT repeat or closely paraphrase these previous questions:\n- ${previousQuestions.join('\n- ')}\n`
              : '')
          : '';

      const promptText = [
        `Generate up to ${questionCount} multiple-choice questions.`,
        `Difficulty: ${difficulty}.`,
        `Output language (questions, options, topic tags, explanations, and title): ${language}.`,
        focusSection,
        combinedText ? `\nSTUDY NOTES:\n${combinedText}` : '\nUse the attached study material.',
      ]
        .filter(Boolean)
        .join('\n');

      const inputBlocks: Array<Record<string, unknown>> = [];
      for (const att of attachments) {
        if (att.kind === 'image' && att.base64Data) {
          inputBlocks.push({
            type: 'image',
            mime_type: att.mimeType,
            data: att.base64Data,
          });
        } else if (att.kind === 'pdf' && att.base64Data) {
          inputBlocks.push({
            type: 'document',
            mime_type: 'application/pdf',
            data: att.base64Data,
          });
        }
      }
      inputBlocks.push({ type: 'text', text: promptText });

      let quiz: GeneratedQuiz;
      try {
        quiz = await callGeminiForQuiz(ai, inputBlocks);
      } catch (firstErr) {
        // Retry once automatically on malformed JSON or schema mismatch
        const message = firstErr instanceof Error ? firstErr.message : '';
        const isSchemaOrJsonError =
          firstErr instanceof z.ZodError ||
          firstErr instanceof SyntaxError ||
          message === 'MALFORMED_JSON' ||
          message === 'EMPTY_GEMINI_RESPONSE';

        if (!isSchemaOrJsonError) {
          throw firstErr;
        }

        quiz = await callGeminiForQuiz(
          ai,
          inputBlocks,
          'IMPORTANT: Return ONLY valid JSON matching the schema with exactly 4 options and 4 wrongExplanations per question, and empty string "" at wrongExplanations[correctIndex].'
        );
      }

      res.json({
        quiz,
        model: GEMINI_MODEL,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const lower = msg.toLowerCase();

      if (msg === 'MISSING_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            'Gemini API key is not configured on the server yet. Please check your environment settings.',
          code: 'MISSING_API_KEY',
        });
        return;
      }

      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        res.status(429).json({
          error: 'Gemini API rate limit reached. Please wait a few seconds and try again.',
          code: 'RATE_LIMITED',
        });
        return;
      }

      if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
        res.status(502).json({
          error: 'Gemini API authentication failed. Please verify the server API key configuration.',
          code: 'API_AUTH_ERROR',
        });
        return;
      }

      if (error instanceof z.ZodError || error instanceof SyntaxError || msg === 'MALFORMED_JSON') {
        res.status(422).json({
          error:
            'Could not extract valid quiz questions from this material. Try clearer notes or fewer pages.',
          code: 'INVALID_AI_OUTPUT',
        });
        return;
      }

      console.error('Error generating quiz:', error);
      res.status(500).json({
        error: 'Something went wrong while generating your quiz. Please try again.',
        code: 'GENERATION_FAILED',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuizNest server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start QuizNest server:', err);
  process.exit(1);
});
