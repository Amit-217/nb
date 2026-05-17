import { z } from 'zod';

export const createAssignedTestSchema = z.object({
  body: z.object({
    questionPaper: z.string().min(1, 'Question paper is required'),
    batch: z.string().min(1, 'Batch is required'),
    scheduledAt: z.string().min(1, 'Scheduled date/time is required'),
    duration: z.number().min(1).optional(),
    status: z.enum(['Upcoming', 'Ongoing', 'Completed', 'Cancelled']).optional(),
  }),
});

export const updateAssignedTestSchema = z.object({
  body: z.object({
    questionPaper: z.string().min(1).optional(),
    batch: z.string().min(1).optional(),
    scheduledAt: z.string().min(1).optional(),
    duration: z.number().min(1).optional(),
    status: z.enum(['Upcoming', 'Ongoing', 'Completed', 'Cancelled']).optional(),
  }),
});
