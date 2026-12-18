import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileText,
  Image as ImageIcon,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_NOTES } from '../data/sampleNotes';
import type {
  Difficulty,
  QuestionCountOption,
  QuizConfig,
  QuizLanguage,
  QuizMode,
  UploadedAttachment,
} from '../types/quiz';
import { formatBytes, parseStudyFile } from '../utils/fileParser';
import { QuizzyMascot } from './QuizzyMascot';

const MIN_WORDS = 50;
const MAX_CHARS = 40000;
const MAX_FILES = 3;

interface HomeNotesScreenProps {
  notesText: string;
  onChangeNotesText: (val: string) => void;
  attachments: UploadedAttachment[];
  onAddAttachment: (att: UploadedAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onGenerate: () => void;
  generationError: string | null;
  onDismissError: () => void;
  embedded?: boolean;
}

export const HomeNotesScreen: React.FC<HomeNotesScreenProps> = ({
  notesText,
  onChangeNotesText,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  config,
  onChangeConfig,
  onGenerate,
  generationError,
  onDismissError,
  embedded = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [sampleIndex, setSampleIndex] = useState(0);

  const wordStats = useMemo(() => {
    const typedWords = notesText.trim().split(/\s+/).filter(Boolean).length;
    const attachmentWords = attachments.reduce((sum, att) => {
      if (!att.extractedText) return sum;
      return sum + att.extractedText.trim().split(/\s+/).filter(Boolean).length;
    }, 0);
    const totalWords = typedWords + attachmentWords;
    const charCount = notesText.length;
    const hasVisualOrPdfBinary = attachments.some(
      (att) => (att.kind === 'image' || att.kind === 'pdf') && Boolean(att.base64Data)
    );
    const isTooLong = charCount > MAX_CHARS;
    const isValid = !isTooLong && (totalWords >= MIN_WORDS || hasVisualOrPdfBinary);
    return {
      typedWords,
      attachmentWords,
      totalWords,
      charCount,
      hasVisualOrPdfBinary,
      isTooLong,
      isValid,
    };
  }, [notesText, attachments]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFileError(null);
    onDismissError();

    const remainingSlots = MAX_FILES - attachments.length;
    if (remainingSlots <= 0) {
      setFileError(`You can attach up to ${MAX_FILES} files at once.`);
      return;
    }

    const files = Array.from(fileList).slice(0, remainingSlots);
    setIsParsingFile(true);
    try {
      for (const file of files) {
        const parsed = await parseStudyFile(file);
        onAddAttachment(parsed);
      }
    } catch (err) {
      setFileError(err instanceof Error ? err.message : 'Could not read that file.');
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleTrySample = () => {
    setFileError(null);
    onDismissError();
    const sample = SAMPLE_NOTES[sampleIndex % SAMPLE_NOTES.length];
    onChangeNotesText(sample.content);
    setSampleIndex((prev) => (prev + 1) % SAMPLE_NOTES.length);
  };

  const nextSampleLabel = SAMPLE_NOTES[sampleIndex % SAMPLE_NOTES.length].label;

  const Wrapper = embedded ? 'div' : 'main';

  return (
    <Wrapper className={embedded ? 'space-y-6' : 'max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8'}>
      {/* Hero with Study Dino */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#141414] dark:text-[#F5F2EC] [text-wrap:balance]">
            Turn study notes into{' '}
            <span className="relative inline-block italic">
              <span
                aria-hidden="true"
                className="absolute -inset-x-1 bottom-1 top-3 bg-[#F5B335]/40 dark:bg-[#F5B335]/30 -rotate-1 rounded-xs"
              />
              <span className="relative">interactive</span>
            </span>{' '}
            quizzes
          </h1>
          <p className="text-base text-[#666159] dark:text-[#A8A298] leading-relaxed">
            Paste lecture notes, upload a PDF, or snap a textbook page. Get instant feedback,
            explanations, and weak-topic drills.
          </p>
        </div>

        <QuizzyMascot
          mood="happy"
          message="Paste your notes and let's make a quiz!"
          size="md"
          bubblePosition="right"
        />
      </section>

      {/* Main Workspace Card */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 sm:p-7 shadow-sm space-y-6">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <label
              htmlFor="study-notes-input"
              className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC]"
            >
              Your Study Notes
            </label>
            <span className="text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums">
              {wordStats.totalWords} words · {wordStats.charCount.toLocaleString()} /{' '}
              {MAX_CHARS.toLocaleString()} chars
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTrySample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#4A6B82] dark:text-[#8AB4D0] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Try Sample Notes ({nextSampleLabel})
            </button>

            {(notesText.length > 0 || attachments.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  onChangeNotesText('');
                  attachments.forEach((a) => onRemoveAttachment(a.id));
                  setFileError(null);
                  onDismissError();
                }}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#666159] dark:text-[#A8A298] hover:text-[#DC3E3E] transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Textarea */}
        <div className="space-y-2">
          <textarea
            id="study-notes-input"
            value={notesText}
            onChange={(e) => {
              onDismissError();
              onChangeNotesText(e.target.value);
            }}
            rows={9}
            maxLength={MAX_CHARS + 500}
            placeholder="Paste your biology, physics, history, or coding study notes here (at least 50 words), or upload a .txt, .pdf, or photo below..."
            className="w-full rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] p-4 text-base text-[#141414] dark:text-[#F5F2EC] placeholder:text-[#8E887E] focus:outline-none focus:ring-2 focus:ring-[#F5B335] focus:border-transparent resize-y leading-relaxed"
          />

          {/* Friendly Validation Guidance */}
          {wordStats.isTooLong ? (
            <p className="text-xs font-medium text-[#DC3E3E]">
              Notes exceed the {MAX_CHARS.toLocaleString()} character limit. Please trim them slightly.
            </p>
          ) : !wordStats.isValid && (notesText.trim().length > 0 || attachments.length > 0) ? (
            <p className="text-xs font-medium text-[#C9860D] dark:text-[#F5B335]">
              Add {Math.max(1, MIN_WORDS - wordStats.totalWords)} more words (or attach a PDF/image)
              so Quizzy has enough facts to build questions.
            </p>
          ) : null}
        </div>

        {/* Drag & Drop File Upload */}
        <div>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              void handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#F5B335] bg-[#F5B335]/10'
                : 'border-[#D6CFC2] dark:border-[#3A352E] hover:border-[#F5B335] bg-[#FAF8F4] dark:bg-[#141311]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.pdf,image/png,image/jpeg,image/webp,image/gif"
              multiple
              onChange={(e) => void handleFiles(e.target.files)}
              className="hidden"
            />
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-xl bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div className="text-center sm:text-left">
                <p className="font-semibold text-[#141414] dark:text-[#F5F2EC]">
                  {isParsingFile
                    ? 'Reading attachment...'
                    : 'Drag & drop study files, or click to upload'}
                </p>
                <p className="text-xs text-[#666159] dark:text-[#A8A298]">
                  Supports .txt (1 MB), .pdf (6 MB), and images PNG/JPG/WEBP (5 MB) · Max {MAX_FILES} files
                </p>
              </div>
            </div>
          </div>

          {fileError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FFE5E5] dark:bg-[#3A1717] px-4 py-2.5 text-sm text-[#B42318] dark:text-[#FCA5A5]">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          {attachments.length > 0 && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] p-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {att.kind === 'image' && att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#E5DFD3] dark:border-[#2F2B26]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-[#F5B335]/15 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center shrink-0">
                        {att.kind === 'image' ? (
                          <ImageIcon className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#141414] dark:text-[#F5F2EC] truncate">
                        {att.name}
                      </p>
                      <p className="text-[11px] text-[#666159] dark:text-[#A8A298] font-mono-nums">
                        {att.kind.toUpperCase()} · {formatBytes(att.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveAttachment(att.id)}
                    aria-label={`Remove ${att.name}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#DC3E3E] hover:bg-[#FFE5E5]/60 dark:hover:bg-[#3A1717] transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Configuration Controls */}
        <div className="pt-2 border-t border-[#E5DFD3] dark:border-[#2F2B26] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Question Count */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#666159] dark:text-[#A8A298]">
              Questions
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3EDE2] dark:bg-[#141311]">
              {([5, 10, 15] as QuestionCountOption[]).map((count) => {
                const active = config.questionCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, questionCount: count })}
                    className={`py-2 rounded-lg text-sm font-bold font-mono-nums transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-[#24211E] text-[#141414] dark:text-[#F5F2EC] shadow-xs border border-[#E5DFD3] dark:border-[#2F2B26]'
                        : 'text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#666159] dark:text-[#A8A298]">
              Difficulty
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3EDE2] dark:bg-[#141311]">
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((diff) => {
                const active = config.difficulty === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, difficulty: diff })}
                    className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#24211E] text-[#141414] dark:text-[#F5F2EC] shadow-xs border border-[#E5DFD3] dark:border-[#2F2B26]'
                        : 'text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#666159] dark:text-[#A8A298]">
              Language
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F3EDE2] dark:bg-[#141311]">
              {(['English', 'Telugu', 'Hindi'] as QuizLanguage[]).map((lang) => {
                const active = config.language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, language: lang })}
                    className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#24211E] text-[#141414] dark:text-[#F5F2EC] shadow-xs border border-[#E5DFD3] dark:border-[#2F2B26]'
                        : 'text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode */}
          <div className="space-y-2">
            <span className="block text-xs font-bold text-[#666159] dark:text-[#A8A298]">
              Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F3EDE2] dark:bg-[#141311]">
              {(['Normal', 'Timed'] as QuizMode[]).map((mode) => {
                const active = config.mode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, mode })}
                    className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#24211E] text-[#141414] dark:text-[#F5F2EC] shadow-xs border border-[#E5DFD3] dark:border-[#2F2B26]'
                        : 'text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                    }`}
                  >
                    {mode === 'Timed' ? 'Timed (30s)' : 'Normal'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Generation Error Banner with Retry */}
        {generationError && (
          <div className="rounded-xl border border-[#DC3E3E]/30 bg-[#FFE5E5] dark:bg-[#3A1717] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm text-[#B42318] dark:text-[#FCA5A5]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{generationError}</span>
            </div>
            {wordStats.isValid && (
              <button
                type="button"
                onClick={onGenerate}
                className="rounded-xl bg-[#DC3E3E] px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition-all shrink-0 cursor-pointer"
              >
                Retry Generation
              </button>
            )}
          </div>
        )}

        {/* Primary CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-[#666159] dark:text-[#A8A298]">
            {wordStats.isValid
              ? `Ready to generate ${config.questionCount} ${config.difficulty.toLowerCase()} questions in ${config.language}.`
              : `Enter at least ${MIN_WORDS} words or attach a PDF/image to enable generation.`}
          </p>

          <button
            type="button"
            disabled={!wordStats.isValid || isParsingFile}
            onClick={onGenerate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-8 py-3.5 text-base font-bold text-white dark:text-[#141414] shadow-sm hover:bg-[#2A2927] dark:hover:bg-white disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-[#F5B335]" />
            Generate Quiz
          </button>
        </div>
      </section>
    </Wrapper>
  );
};
