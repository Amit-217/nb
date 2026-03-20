import bcrypt from 'bcrypt';
import Test from '../models/testModel.js';
import Question from '../models/questionModel.js';
import Student from '../models/studentModel.js';
import Admission from '../models/admissionModel.js';
import AppError from '../utils/AppError.js';
import { sendExamInviteEmail } from './emailService.js';

// ─── ADMIN TEST SERVICES ────────────────────────────────────────────────────

export const createTestService = async (body) => {
    const test = await Test.create(body);
    return test;
};

export const getTestsService = async (query) => {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    if (query.batchId) filter.batchId = query.batchId;
    if (query.mode) filter.mode = query.mode;

    const tests = await Test.find(filter)
        .populate('batchId', 'batchName timing')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Test.countDocuments(filter);

    return {
        tests,
        pagination: {
            total,
            page,
            pages: Math.ceil(total / limit)
        }
    };
};

export const updateTestService = async (id, updateData) => {
    const test = await Test.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!test) throw new AppError('Test not found', 404);
    return test;
};

// ─── QUESTION SERVICES ──────────────────────────────────────────────────────

export const addQuestionService = async (testId, body) => {
    const test = await Test.findById(testId);
    if (!test) throw new AppError('Test not found', 404);

    if (test.mode === 'Offline') {
        throw new AppError('Offline tests do not use questions. Use the offline score API instead.', 400);
    }

    const question = await Question.create({ testId, ...body });
    return question;
};

export const getQuestionsService = async (testId) => {
    const test = await Test.findById(testId);
    if (!test) throw new AppError('Test not found', 404);

    const questions = await Question.find({ testId });
    return questions;
};

// ─── SEND EXAM INVITES ───────────────────────────────────────────────────────

const generateRandomPassword = (length = 8) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

export const sendExamInvitesService = async (testId) => {
    const test = await Test.findById(testId).populate('batchId', 'batchName');
    if (!test) throw new AppError('Test not found', 404);

    // Auto-assign testCode to existing tests that don't have one
    if (!test.testCode) {
        await test.save(); // triggers pre('save') hook to generate testCode
    }

    const admissions = await Admission.find({
        batchId: test.batchId._id,
        isDeleted: false,
        status: 'Active'
    }).populate('studentId');

    if (!admissions.length) throw new AppError('No active students found in this batch', 404);

    const baseUrl = process.env.STUDENT_PORTAL_URL || 'http://localhost:5173';
    const loginUrl = `${baseUrl}/student/login`;
    const testUrl = `${baseUrl}/test/${test.testCode}`;

    let sent = 0, skipped = 0, failed = 0;

    for (const admission of admissions) {
        const student = admission.studentId;
        if (!student || !student.email) { skipped++; continue; }

        const plainPassword = generateRandomPassword();
        const hashed = await bcrypt.hash(plainPassword, 10);

        await Student.findByIdAndUpdate(student._id, { examPassword: hashed });

        try {
            await sendExamInviteEmail({ student, test, plainPassword, loginUrl, testUrl });
            sent++;
        } catch {
            failed++;
        }
    }

    return { sent, skipped, failed, total: admissions.length };
};
