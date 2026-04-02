import { z } from 'zod';

export const createTaskSchema = z.object({
    body: z.object({
        title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty'),
        description: z.string({ required_error: 'Description is required' }).min(1, 'Description cannot be empty'),
        assignedTo: z.array(z.string()).min(1, 'At least one employee must be assigned'),
        startDate: z.string({ required_error: 'Start Date is required' }).refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid start date format' }
        ),
        dueDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid due date format' }
        ).optional(),
        status: z.enum(['ASSIGNED', 'IN_PROGRESS', 'COMPLETED']).optional(),
        isArchived: z.boolean().optional(),
    }),
});

export const updateTaskSchema = z.object({
    body: z.object({
        title: z.string().min(1, 'Title cannot be empty').optional(),
        description: z.string().min(1, 'Description cannot be empty').optional(),
        assignedTo: z.array(z.string()).min(1, 'At least one employee must be assigned').optional(),
        startDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid start date format' }
        ).optional(),
        dueDate: z.string().refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid due date format' }
        ).optional(),
        status: z.enum(['ASSIGNED', 'IN_PROGRESS', 'COMPLETED']).optional(),
        isArchived: z.boolean().optional(),
    }),
});
