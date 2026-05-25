import { z } from 'zod';

export const createCustomerSchema = z.object({
    body: z.object({
        companyName: z.string().min(1, 'Company name is required'),
        contactPerson: z.string().min(1, 'Contact person is required'),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile number must be exactly 10 digits'),
        email: z.string().email('Invalid email format').optional().or(z.literal('')),
        city: z.string().optional(),
        state: z.string().optional(),
        stateCode: z.string().optional(),
        address: z.string().optional(),
        gstNo: z.string().optional()
    }),
});

export const updateCustomerSchema = z.object({
    body: z.object({
        companyName: z.string().min(1, 'Company name must not be empty').optional(),
        contactPerson: z.string().min(1, 'Contact person must not be empty').optional(),
        mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile number must be exactly 10 digits').optional(),
        email: z.string().email('Enter valid email').optional().or(z.literal('')),
        city: z.string().optional(),
        state: z.string().optional(),
        stateCode: z.string().optional(),
        address: z.string().optional(),
        gstNo: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});
