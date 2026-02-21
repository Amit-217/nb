import { z } from 'zod';

export const createEnquirySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required'),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Invalid mobile number'),
        email: z.string().email('Invalid email format').optional().or(z.literal('')),
        city: z.string().optional(),
        courseInterestedId: z.string().min(1, 'Course is required'),
        source: z.enum(['Walk-in', 'Call', 'Website', 'Reference']).optional(),
    }),
});

export const updateEnquirySchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name must not be empty').optional(),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Invalid mobile number').optional(),
        email: z.string().email('Invalid email format').optional().or(z.literal('')),
        city: z.string().optional(),
        source: z.enum(['Walk-in', 'Call', 'Website', 'Reference']).optional(),
        status: z.enum(['New', 'Follow-up', 'Converted', 'Not Interested']).optional(),
    }),
});
