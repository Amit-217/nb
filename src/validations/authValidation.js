import { z } from 'zod';

export const loginSchema = z.object({
    body: z.object({
        email: z.string().trim().email('Invalid email format'),
        password: z.string().min(1, 'Password is required'),
        rememberMe: z.boolean().optional(),
    }),
});

export const studentLoginSchema = z.object({
    body: z.object({
        email: z.string().trim().email('Invalid email format'),
        password: z.string().min(1, 'Password is required'),
        rememberMe: z.boolean().optional(),
    }),
});

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().trim().email('Invalid email format'),
    }),
});

export const resendOtpSchema = z.object({
    body: z.object({
        email: z.string().trim().email('Invalid email format'),
    }),
});

export const resetPasswordSchema = z.object({
    body: z.object({
        email: z.string().trim().email('Invalid email format'),
        otp: z.string().min(6, 'OTP must be 6 characters').max(6, 'OTP must be 6 characters'),
        newPassword: z.string().min(6, 'Password must be at least 6 characters'),
        confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters'),
    }).refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    }),
});
