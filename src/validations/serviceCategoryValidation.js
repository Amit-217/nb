import { z } from 'zod';

export const createServiceCategorySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Service name is required'),
        code: z.string().min(1, 'Service code is required'),
    }),
});

export const updateServiceCategorySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Service name must not be empty').optional(),
        code: z.string().min(1, 'Service code must not be empty').optional(),
        isActive: z.boolean().optional(),
    }),
});
