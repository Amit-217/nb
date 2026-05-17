import { z } from 'zod';

const questionSchema = z.object({
  questionText: z.string().min(1, 'Question text is required'),
  options: z
    .array(z.string())
    .min(2, 'At least 2 options are required')
    .max(6, 'Maximum 6 options allowed'),
  correctOptionIndex: z
    .number()
    .int()
    .min(0, 'Correct option index must be 0 or greater'),
  marks: z.number().min(0, 'Marks must be 0 or greater').default(1),
  explanation: z.string().optional().nullable(),
});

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
      .array(questionSchema)
      .min(1, 'At least one question is required'),
  }),
});

export const updateQuestionPaperSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    subject: z.string().min(1).optional(),
    duration: z.number().min(1).optional(),
    totalMarks: z.number().min(0).optional(),
    passingMarks: z.number().min(0).optional(),
    difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional(),
    instructions: z.string().optional().nullable(),
    questions: z.array(questionSchema).min(1).optional(),
    isActive: z.boolean().optional(),
  }),
});
