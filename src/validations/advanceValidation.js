import { z } from 'zod';

export const createAdvanceSchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        amount: z.number().positive('Advance amount must be greater than 0'),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
        remarks: z.string().optional(),
    }),
});

export const updateAdvanceSchema = z.object({
    body: z.object({
        amount: z.number().positive('Advance amount must be greater than 0').optional(),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }).optional(),
        remarks: z.string().optional(),
        repaidAmount: z.number().min(0).optional(),
        repaidDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid repaid date format" }).optional(),
    }),
});
