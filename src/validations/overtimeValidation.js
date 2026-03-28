import { z } from 'zod';

export const createOvertimeSchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
        units: z.number()
            .positive('Overtime units must be greater than 0')
            .max(3, 'Overtime units cannot exceed 3')
            .refine((val) => val % 0.5 === 0, { message: "Units must be in multiples of 0.5" }),
    }),
});

export const updateOvertimeSchema = z.object({
    body: z.object({
        units: z.number()
            .positive('Overtime units must be greater than 0')
            .max(3, 'Overtime units cannot exceed 3')
            .refine((val) => val % 0.5 === 0, { message: "Units must be in multiples of 0.5" }),
    }),
});
