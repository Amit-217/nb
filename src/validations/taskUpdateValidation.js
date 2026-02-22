import { z } from 'zod';

export const createTaskUpdateSchema = z.object({
    body: z.object({
        date: z.string({ required_error: 'Date is required' }).refine(
            (date) => !isNaN(new Date(date).getTime()),
            { message: 'Invalid date format. Recommended format is YYYY-MM-DD' }
        ),
        comment: z.string({ required_error: 'Comment is required' }).trim().min(1, 'Comment cannot be empty'),
    }),
});
