import { z } from 'zod';

export const createBatchSchema = z.object({
    body: z.object({
        batchName: z.string().min(1, 'Batch name is required'),
        courseId: z.string().min(1, 'Course ID is required'),
        startDate: z.string().min(1, 'Start date is required'),
        endDate: z.string().optional(),
        status: z.enum(['Upcoming', 'Running', 'Completed']).optional(),
    }),
});

export const updateBatchSchema = z.object({
    body: z.object({
        batchName: z.string().min(1, 'Batch name must not be empty').optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        status: z.enum(['Upcoming', 'Running', 'Completed']).optional(),
        isActive: z.boolean().optional(),
    }),
});
