import { z } from 'zod';

export const createCourseSchema = z.object({
    body: z.object({
        courseName: z.string().min(1, 'Course name is required'),
        level: z.string().optional(),
        duration: z.string().optional(),
        fees: z.number().min(0, 'Fees must be greater than or equal to 0').optional(),
    }),
});

export const updateCourseSchema = z.object({
    body: z.object({
        courseName: z.string().min(1, 'Course name must not be empty').optional(),
        level: z.string().optional(),
        duration: z.string().optional(),
        fees: z.number().min(0, 'Fees must be greater than or equal to 0').optional(),
        isActive: z.boolean().optional(),
    }),
});
