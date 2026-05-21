import { z } from 'zod';

export const generateSalarySchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        month: z.string().regex(/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format'),
        note: z.string().optional(),
        standardDeduction: z.number().min(0, 'Standard deduction must be 0 or higher').optional(),
        advanceDeduction: z.number().min(0, 'Advance deduction must be 0 or higher').optional(),
        bonusAmount: z.number().min(0, 'Bonus amount must be 0 or higher').optional(),
    }),
});
