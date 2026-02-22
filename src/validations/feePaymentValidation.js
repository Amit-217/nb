import { z } from 'zod';

export const createFeePaymentSchema = z.object({
    body: z.object({
        installmentNo: z.number({ required_error: 'Installment Number is required' })
            .refine(val => val === 1 || val === 2, { message: "Installment number must strictly be 1 or 2" }),
        amount: z.number({ required_error: 'Amount is required' }).min(1, 'Amount must be at least 1'),
        paymentDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid Date Format' }
        ).optional(),
        paymentMode: z.enum(['Cash', 'UPI', 'Bank']).optional().default('Cash'),
        remarks: z.string().optional().nullable(),
    }),
});
