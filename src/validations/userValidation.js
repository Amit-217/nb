import { z } from 'zod';

export const createUserSchema = z.object({
    body: z.object({
        name: z.string().min(1, 'Name is required'),
        mobile: z.string().min(10, 'Mobile must be at least 10 digits'),
        email: z.string().email('Invalid email format'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE', 'SUPERVISOR']).optional(),
    }),
});

export const updateUserSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        mobile: z.string().optional(),
        role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE', 'SUPERVISOR']).optional(),
        isActive: z.boolean().optional(),
    }),
});

export const changePasswordSchema = z.object({
    body: z.object({
        currentPassword: z.string().min(1, 'Current password is required'),
        newPassword: z.string().min(6, 'New password must be at least 6 characters'),
        confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "New passwords don't match",
        path: ["confirmPassword"],
    }),
});
