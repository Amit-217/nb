import { z } from 'zod';

export const createWorkOrderSchema = z.object({
    body: z.object({
        customerId: z.string().min(1, 'Customer ID is required'),
        serviceCategoryId: z.string().min(1, 'Service Category ID is required'),
        jobTitle: z.string().min(1, 'Job title is required'),
        location: z.string().optional(),
        workDate: z.string().datetime({ message: "Valid work date (ISO8601) is required" })
            // Optional fallback if user is tracking just YYYY-MM-DD
            .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid work date (YYYY-MM-DD or ISO8601) is required")),
    }),
});

export const updateWorkOrderSchema = z.object({
    body: z.object({
        jobTitle: z.string().min(1, 'Job title must not be empty').optional(),
        location: z.string().optional(),
        workDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
        status: z.enum(["Draft", "Quotation Sent", "Approved", "Work Started", "Report Generated", "Closed"]).optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateWorkOrderStatusSchema = z.object({
    body: z.object({
        status: z.enum(["Draft", "Quotation Sent", "Approved", "Work Started", "Report Generated", "Closed"], {
            errorMap: () => ({ message: "Invalid status value provided" })
        })
    }),
});
