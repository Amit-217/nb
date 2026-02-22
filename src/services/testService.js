import Test from '../models/testModel.js';
import Question from '../models/questionModel.js';
import AppError from '../utils/AppError.js';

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
