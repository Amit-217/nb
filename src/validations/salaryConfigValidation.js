import { z } from 'zod';

export const createSalaryConfigSchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        monthlySalary: z.number().positive('Monthly salary must be greater than 0'),
        effectiveFrom: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid effectiveFrom date format" }),
    }),
});
