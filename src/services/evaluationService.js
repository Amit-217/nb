import mongoose from 'mongoose';
import Test from '../models/testModel.js';
import Question from '../models/questionModel.js';
import TestAttempt from '../models/testAttemptModel.js';
import AppError from '../utils/AppError.js';
import { calculateScore } from '../utils/calculateScore.js';

// Resolve a test by testCode (e.g. TEST1234) or MongoDB _id
const resolveTest = async (identifier) => {
    const isObjectId = mongoose.Types.ObjectId.isValid(identifier) && identifier.length === 24;
    const query = isObjectId
        ? { _id: identifier, isActive: true }
        : { testCode: identifier.toUpperCase(), isActive: true };
    return Test.findOne(query);
};

// ─── START TEST ─────────────────────────────────────────────────────────────
export const startTestService = async (identifier, studentId) => {
    // 1. Verify test is active and within scheduled time
    const test = await resolveTest(identifier);
    if (!test) throw new AppError('Test not found or is not active', 404);
    const testId = test._id;

    const now = new Date();
    if (now < test.startTime) {
        throw new AppError(`Test has not started yet. It starts at ${test.startTime.toLocaleString()}`, 400);
    }
    if (now > test.endTime) {
        throw new AppError('Test has already ended.', 400);
    }

    if (test.mode === 'Offline') {
        throw new AppError('This is an offline test. Please contact your instructor.', 400);
    }

    // 2. Block students who have already submitted
    const existingAttempt = await TestAttempt.findOne({ testId, studentId });
    if (existingAttempt && existingAttempt.submittedAt) {
        throw new AppError('You have already completed this exam. Each student can only attempt the exam once.', 400);
    }
    if (!existingAttempt) {
        await TestAttempt.create({ testId, studentId, startedAt: new Date() });
    }

    // 4. Return questions WITHOUT correctOption
    const questions = await Question.find({ testId }).select('-correctOption');

    return {
        test: {
            testName: test.testName,
            durationMinutes: test.durationMinutes,
            totalMarks: test.totalMarks,
            passingMarks: test.passingMarks,
            endTime: test.endTime
        },
        questions
    };
};

// ─── SUBMIT TEST ─────────────────────────────────────────────────────────────
export const submitTestService = async (identifier, studentId, answers) => {
    const test = await resolveTest(identifier);
    if (!test) throw new AppError('Test not found.', 404);
    const testId = test._id;

    const attempt = await TestAttempt.findOne({ testId, studentId });
    if (!attempt) throw new AppError('No active attempt found.', 404);
    if (attempt.submittedAt) throw new AppError('Test already submitted.', 400);

    const questions = await Question.find({ testId });

    // Detailed Calculation
    let score = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    questions.forEach(q => {
        const studentAns = answers.find(a => a.questionId.toString() === q._id.toString());
        if (studentAns && studentAns.selectedOption === q.correctOption) {
            score += q.marks;
            correctCount++;
        } else if (studentAns) {
            incorrectCount++;
        }
    });

    const percentage = (correctCount / questions.length) * 100;
    const result = percentage >= test.passingPercentage ? 'PASS' : 'FAIL';

    attempt.answers = answers;
    attempt.score = score;
    attempt.correctCount = correctCount;
    attempt.incorrectCount = incorrectCount;
    attempt.percentage = percentage;
    attempt.result = result;
    attempt.submittedAt = new Date();
    await attempt.save();

    return {
        score,
        correctCount,
        incorrectCount,
        totalQuestions: questions.length,
        percentage,
        result,
        submittedAt: attempt.submittedAt
    };
};

// ─── OFFLINE SCORE (Admin records score manually) ────────────────────────────
export const recordOfflineScoreService = async (testId, studentId, score) => {
    // 1. Verify test is Offline
    const test = await Test.findById(testId);
    if (!test) throw new AppError('Test not found', 404);
    if (test.mode !== 'Offline') {
        throw new AppError('This endpoint is only for Offline tests.', 400);
    }

    // 2. Block duplicate recording
    const existing = await TestAttempt.findOne({ testId, studentId });
    if (existing) {
        throw new AppError('A score has already been recorded for this student.', 400);
    }

    // 3. Validate score doesn't exceed total
    if (score > test.totalMarks) {
        throw new AppError(`Score (${score}) cannot exceed total marks (${test.totalMarks}).`, 400);
    }

    const percentage = (score / test.totalMarks) * 100;
    const result = percentage >= test.passingPercentage ? 'PASS' : 'FAIL';

    // 4. Create direct submission (no questions involved)
    const attempt = await TestAttempt.create({
        testId,
        studentId,
        answers: [],
        score,
        percentage,
        result,
        startedAt: new Date(),
        submittedAt: new Date()
    });

    return attempt;
};

export const getTestResultsService = async (testId) => {
    const attempts = await TestAttempt.find({ testId, submittedAt: { $ne: null } })
        .populate('studentId', 'name email studentId')
        .sort({ score: -1 });

    return attempts.map(a => ({
        studentName: a.studentId?.name || 'Unknown',
        studentEmail: a.studentId?.email || '—',
        studentCode: a.studentId?.studentId || '—',
        score: a.score,
        totalQuestions: (a.answers || []).length,
        correctCount: a.correctCount,
        incorrectCount: a.incorrectCount,
        percentage: a.percentage,
        result: a.result,
        submittedAt: a.submittedAt,
    }));
};

export const getFacultyAnalyticsService = async (testId) => {
    const attempts = await TestAttempt.find({ testId, submittedAt: { $ne: null } });
    const questions = await Question.find({ testId });

    const analytics = questions.map(q => {
        let totalIncorrect = 0;
        attempts.forEach(att => {
            const ans = att.answers.find(a => a.questionId.toString() === q._id.toString());
            if (ans && ans.selectedOption !== q.correctOption) {
                totalIncorrect++;
            }
        });

        return {
            questionId: q._id,
            questionText: q.questionText,
            incorrectCount: totalIncorrect,
            incorrectPercentage: attempts.length > 0 ? (totalIncorrect / attempts.length) * 100 : 0
        };
    });

    return analytics.sort((a, b) => b.incorrectCount - a.incorrectCount);
};
