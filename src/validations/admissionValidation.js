import { z } from 'zod';

export const createAdmissionSchema = z.object({
    body: z.object({
        studentId: z.string({ required_error: 'Student ID is required' }),
        courseId: z.string({ required_error: 'Course ID is required' }),
        batchId: z.string({ required_error: 'Batch ID is required' }),
        admissionDate: z.string({ required_error: 'Admission Date is required' }).refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid Date Format' }
        ),
        totalFees: z.number({ required_error: 'Total Fees is required' }).min(0, 'Total fees cannot be negative'),
        discount: z.number().min(0).optional().default(0),
        // finalPayable is calculated internally, but we can accept it if the frontend calculates it.
        finalPayable: z.number({ required_error: 'Final Payable amount is required' }).min(0),
    }).refine((data) => data.finalPayable === (data.totalFees - (data.discount || 0)), {
        message: "finalPayable must equal totalFees minus discount",
        path: ["finalPayable"]
    })
});

export const updateAdmissionSchema = z.object({
    body: z.object({
        courseId: z.string().optional(),
        batchId: z.string().optional(),
        status: z.enum(['Active', 'Completed', 'Cancelled']).optional(),
    }),
});
