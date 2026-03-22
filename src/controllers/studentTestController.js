import * as evaluationService from '../services/evaluationService.js';
import catchAsync from '../utils/catchAsync.js';
import Test from '../models/testModel.js';
import mongoose from 'mongoose';

// GET /api/tests/:id/start
// Students see test metadata + questions (correctOption hidden)
export const startTest = catchAsync(async (req, res) => {
    const studentId = req.user.id || req.user.userId;
    if (!studentId) {
        return res.status(401).json({ success: false, message: 'Unauthorized. User ID missing.', data: null });
    }

    const data = await evaluationService.startTestService(req.params.id, studentId);
    res.status(200).json({ success: true, message: 'Test started', data });
});

// POST /api/tests/:id/submit
export const submitTest = catchAsync(async (req, res) => {
    const studentId = req.user.id || req.user.userId;
    const { answers } = req.body;
    const result = await evaluationService.submitTestService(req.params.id, studentId, answers);
    res.status(200).json({ success: true, message: 'Test submitted and evaluated', data: result });
});

export const getAvailableTests = catchAsync(async (req, res) => {
    const tests = await Test.find({ mode: 'Online', isActive: true })
        .sort({ startTime: -1 })
        .populate('batchId', 'batchName timing');
    res.status(200).json({ success: true, count: tests.length, data: tests });
});
