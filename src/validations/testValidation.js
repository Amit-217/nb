import { z } from 'zod';

export const createTestSchema = z.object({
    body: z.object({
        testName: z.string({ required_error: 'Test name is required' }).trim().min(2),
        batchId: z.string({ required_error: 'Batch ID is required' }),
        durationMinutes: z.number({ required_error: 'Duration is required' }).min(1, 'Duration must be at least 1 minute'),
        totalMarks: z.number({ required_error: 'Total marks is required' }).min(1),
        passingMarks: z.number().min(1).optional().nullable(),
        passingPercentage: z.number({ required_error: 'Passing percentage is required' }).min(1).max(100).default(40),
        mode: z.enum(['Online', 'Offline'], { required_error: 'Mode must be Online or Offline' }),
    }).refine((data) => !data.passingMarks || data.passingMarks <= data.totalMarks, {
        message: 'Passing marks cannot exceed total marks',
        path: ['passingMarks']
    })
});

export const updateTestSchema = z.object({
    body: z.object({
        testName: z.string().trim().min(2).optional(),
        durationMinutes: z.number().min(1).optional(),
        totalMarks: z.number().min(1).optional(),
        passingMarks: z.number().min(1).optional(),
        passingPercentage: z.number().min(1).max(100).optional(),
        isActive: z.boolean().optional(),
        startTime: z.string().datetime().optional(),
        endTime: z.string().datetime().optional(),
    })
});

export const addQuestionSchema = z.object({
    body: z.object({
        type: z.enum(['MCQ', 'PASSAGE'], { required_error: 'Question type required' }),
        passageName: z.string().trim().optional().nullable(),
        passageText: z.string().optional().nullable(),
        passageId: z.string().optional().nullable(),
        questionText: z.string({ required_error: 'Question text is required' }).trim().min(1),
        options: z.array(z.string()).length(4, 'Exactly 4 options are required'),
        correctOption: z.number({ required_error: 'Correct option is required' }).min(0).max(3),
        marks: z.number().min(1).optional().default(1),
    }).refine((data) => {
        // passageText required only when creating a NEW passage (no passageId provided)
        if (data.type === 'PASSAGE' && !data.passageId && !data.passageText) return false;
        return true;
    }, { message: 'passageText is required when creating a new passage', path: ['passageText'] })
        .refine((data) => {
            if (data.type === 'PASSAGE' && !data.passageId && !data.passageName) return false;
            return true;
        }, { message: 'passageName is required when creating a new passage', path: ['passageName'] })
});

export const submitTestSchema = z.object({
    body: z.object({
        studentId: z.string({ required_error: 'Student ID is required' }),
        answers: z.array(
            z.object({
                questionId: z.string(),
                selectedOption: z.number().min(0).max(3)
            })
        )
    })
});

export const offlineScoreSchema = z.object({
    body: z.object({
        studentId: z.string({ required_error: 'Student ID is required' }),
        score: z.number({ required_error: 'Score is required' }).min(0),
    })
});
