import * as testService from '../services/testService.js';
import * as evaluationService from '../services/evaluationService.js';
import catchAsync from '../utils/catchAsync.js';

// ─── TEST MANAGEMENT ──────────────────────────────────────────────────────

export const createTest = catchAsync(async (req, res) => {
    const test = await testService.createTestService(req.body);
    res.status(201).json({ success: true, message: 'Test created successfully', data: test });
});

export const getTests = catchAsync(async (req, res) => {
    const data = await testService.getTestsService(req.query);
    res.status(200).json({ success: true, message: 'Tests fetched successfully', data });
});

export const updateTest = catchAsync(async (req, res) => {
    const test = await testService.updateTestService(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Test updated successfully', data: test });
});

// ─── QUESTION MANAGEMENT ──────────────────────────────────────────────────

export const addQuestion = catchAsync(async (req, res) => {
    const question = await testService.addQuestionService(req.params.id, req.body);
    res.status(201).json({ success: true, message: 'Question added successfully', data: question });
});

export const getQuestions = catchAsync(async (req, res) => {
    const questions = await testService.getQuestionsService(req.params.id);
    res.status(200).json({ success: true, message: 'Questions fetched', data: questions });
});

export const getPassages = catchAsync(async (req, res) => {
    const passages = await testService.getPassagesService(req.params.id);
    res.status(200).json({ success: true, message: 'Passages fetched', data: passages });
});

// ─── OFFLINE SCORE RECORDING ─────────────────────────────────────────────

export const recordOfflineScore = catchAsync(async (req, res) => {
    const { studentId, score } = req.body;
    const attempt = await evaluationService.recordOfflineScoreService(req.params.id, studentId, score);
    res.status(201).json({ success: true, message: 'Offline score recorded', data: attempt });
});

export const getFacultyAnalytics = catchAsync(async (req, res) => {
    const analytics = await evaluationService.getFacultyAnalyticsService(req.params.id);
    res.status(200).json({ success: true, message: 'Faculty analytics fetched', data: analytics });
});

export const getTestResults = catchAsync(async (req, res) => {
    const results = await evaluationService.getTestResultsService(req.params.id);
    res.status(200).json({ success: true, message: 'Test results fetched', data: results });
});

export const sendExamInvites = catchAsync(async (req, res) => {
    const result = await testService.sendExamInvitesService(req.params.id);
    res.status(200).json({
        success: true,
        message: `Invites sent to ${result.sent} student(s). Skipped: ${result.skipped} (no email). Failed: ${result.failed}.`,
        data: result
    });
});
