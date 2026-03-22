import { z } from 'zod';

export const createStudentSchema = z.object({
    body: z.object({
        fullName: z.string({ required_error: 'Full Name is required' }).trim().min(2, 'Name must be at least 2 characters'),
        mobile: z.string({ required_error: 'Mobile number is required' }).regex(/^[0-9]{10}$/, 'Mobile must be exactly 10 digits'),
        dob: z.string({ required_error: 'Date of birth is required' }).min(1, 'Date of birth is required'),
        email: z.string().email('Invalid email format').optional().nullable(),
        dob: z.string().or(z.date()).optional().nullable(),
        city: z.string().optional().nullable(),
        qualification: z.string().optional().nullable(),
        sponsorType: z.enum(['Individual', 'Company']).optional(),
        companyName: z.string().optional().nullable(),
        enquiryId: z.string().optional() // Special requirement for bridging
    }),
});

export const updateStudentSchema = z.object({
    body: z.object({
        fullName: z.string().trim().min(2).optional(),
        mobile: z.string().regex(/^[0-9]{10}$/).optional(),
        email: z.string().email().optional().nullable(),
        dob: z.string().or(z.date()).optional().nullable(),
        city: z.string().optional().nullable(),
        qualification: z.string().optional().nullable(),
        sponsorType: z.enum(['Individual', 'Company']).optional(),
        companyName: z.string().optional().nullable(),
    }),
});
