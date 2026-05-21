import { z } from 'zod';

const effectiveFromSchema = z.string().regex(
    /^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/,
    'effectiveFrom must be YYYY-MM or YYYY-MM-DD',
).refine((val) => {
    const [year, month, day = '01'] = val.split('-');
    const parsed = new Date(`${year}-${month}-${day}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime());
}, { message: 'Invalid effectiveFrom month or date' });

export const createSalaryConfigSchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        monthlySalary: z.number().positive('Monthly salary must be greater than 0'),
        effectiveFrom: effectiveFromSchema,
    }),
});
