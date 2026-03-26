import { z } from 'zod';

export const generateSalarySchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
        note: z.string().optional(),
    }),
});
