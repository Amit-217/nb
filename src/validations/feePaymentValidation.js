import { z } from 'zod';

export const createFeePaymentSchema = z.object({
    body: z.object({
        installmentNo: z.number({ required_error: 'Installment Number is required' })
            .int({ message: 'Installment number must be an integer' })
            .min(1, 'Installment number must be between 1 and 4')
            .max(4, 'Installment number must be between 1 and 4'),
        amount: z.number({ required_error: 'Amount is required' }).min(1, 'Amount must be at least 1'),
        paymentDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid Date Format' }
        ).optional(),
        paymentMode: z.enum(['Cash', 'UPI', 'Bank']).optional().default('Cash'),
        remarks: z.string().optional().nullable(),
    }),
});

export const payRemainingFeeSchema = z.object({
    body: z.object({
        paymentDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid Date Format' }
        ).optional(),
        paymentMode: z.enum(['Cash', 'UPI', 'Bank']).optional().default('Cash'),
        remarks: z.string().optional().nullable(),
    }),
});
