import { z } from 'zod';

// ── Sub-question schema (inside passage items) ────────────────────────────────

const subQuestionSchema = z.object({
  questionText: z.string().min(1, 'Sub-question text is required'),
  options: z
    .array(z.string())
    .min(2, 'At least 2 options are required')
    .max(6, 'Maximum 6 options allowed'),
  correctOptionIndex: z.number().int().min(0, 'Correct option index must be 0 or greater'),
  marks: z.number().min(0, 'Marks must be 0 or greater').default(1),
  explanation: z.string().optional().nullable(),
});

// ── Direct MCQ item ───────────────────────────────────────────────────────────

const directQuestionSchema = z.object({
  type: z.literal('direct'),
  questionText: z.string().min(1, 'Question text is required'),
  options: z
    .array(z.string())
    .min(2, 'At least 2 options are required')
    .max(6, 'Maximum 6 options allowed'),
  correctOptionIndex: z.number().int().min(0, 'Correct option index must be 0 or greater'),
  marks: z.number().min(0, 'Marks must be 0 or greater').default(1),
  explanation: z.string().optional().nullable(),
});

// ── Passage item ──────────────────────────────────────────────────────────────

const passageQuestionSchema = z.object({
  type: z.literal('passage'),
  passageText: z.string().min(1, 'Passage text is required'),
  questions: z
    .array(subQuestionSchema)
    .min(1, 'Passage must have at least one question'),
});

// ── Subjective (fill-in-the-blank / typed answer) item ────────────────────────

const subjectiveQuestionSchema = z.object({
  type: z.literal('subjective'),
  questionText: z.string().min(1, 'Question text is required'),
  correctAnswer: z.string().min(1, 'Correct answer is required'),
  marks: z.number().min(0, 'Marks must be 0 or greater').default(1),
  explanation: z.string().optional().nullable(),
});

// ── Union question item ───────────────────────────────────────────────────────

const questionItemSchema = z.discriminatedUnion('type', [
  directQuestionSchema,
  passageQuestionSchema,
  subjectiveQuestionSchema,
]);

// ── Create schema ─────────────────────────────────────────────────────────────

export const createQuestionPaperSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    subject: z.string().min(1, 'Subject is required'),
    duration: z.number().min(1, 'Duration must be at least 1 minute'),
    totalMarks: z.number().min(0).optional(),
    passingMarks: z.number().min(0).optional(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional(),
    instructions: z.string().optional().nullable(),
    questions: z
      .array(questionItemSchema)
      .min(1, 'At least one question is required'),
  }),
});

// ── Update schema ─────────────────────────────────────────────────────────────

export const updateQuestionPaperSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    subject: z.string().min(1).optional(),
    duration: z.number().min(1).optional(),
    totalMarks: z.number().min(0).optional(),
    passingMarks: z.number().min(0).optional(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional(),
    instructions: z.string().optional().nullable(),
    questions: z.array(questionItemSchema).min(1).optional(),
    isActive: z.boolean().optional(),
  }),
});
