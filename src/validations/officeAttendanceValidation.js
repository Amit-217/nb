import { z } from 'zod';

export const markAttendanceSchema = z.object({
    body: z.object({
        employeeId: z.string().min(1, 'Employee ID is required'),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
        status: z.enum(['PRESENT', 'HOLIDAY', 'LEAVE', 'ABSENT', 'HALF_DAY']),
    }),
});

export const bulkMarkAttendanceSchema = z.object({
    body: z.object({
        attendances: z.array(
            z.object({
                employeeId: z.string().min(1, 'Employee ID is required'),
                status: z.enum(['PRESENT', 'HOLIDAY', 'LEAVE', 'ABSENT', 'HALF_DAY']),
            })
        ).min(1, 'At least one attendance record is required'),
        date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
    }),
});

export const updateAttendanceSchema = z.object({
    body: z.object({
        status: z.enum(['PRESENT', 'HOLIDAY', 'LEAVE', 'ABSENT', 'HALF_DAY']),
    }),
});
