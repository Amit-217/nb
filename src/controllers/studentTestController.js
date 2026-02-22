import * as evaluationService from '../services/evaluationService.js';
import catchAsync from '../utils/catchAsync.js';

// GET /api/tests/:id/start
// Students see test metadata + questions (correctOption hidden)
export const startTest = catchAsync(async (req, res) => {
    const { studentId } = req.query; // studentId passed as query param from frontend
    if (!studentId) {
        return res.status(400).json({ success: false, message: 'studentId is required as a query parameter', data: null });
    }

    const data = await evaluationService.startTestService(req.params.id, studentId);
    res.status(200).json({ success: true, message: 'Test started', data });
});

// POST /api/tests/:id/submit
export const submitTest = catchAsync(async (req, res) => {
    const { studentId, answers } = req.body;
    const result = await evaluationService.submitTestService(req.params.id, studentId, answers);
    res.status(200).json({ success: true, message: 'Test submitted and evaluated', data: result });
});
