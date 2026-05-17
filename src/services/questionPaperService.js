import QuestionPaper from "../models/questionPaperModel.js";
import { generatePaperId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Compute total marks from a question items array.
 * - direct items: use item.marks
 * - passage items: sum marks of all sub-questions
 */
const computeItemsTotal = (items = []) =>
  items.reduce((sum, item) => {
    if (item.type === "passage") {
      return sum + (item.questions || []).reduce((s, q) => s + (q.marks || 0), 0);
    }
    return sum + (item.marks || 0);
  }, 0);

// ── Create ────────────────────────────────────────────────────────────────────

export const createQuestionPaperService = async (body) => {
  const {
    title,
    subject,
    duration,
    totalMarks,
    passingMarks,
    difficulty,
    instructions,
    questions,
  } = body;

  // Auto-calculate totalMarks from questions if not provided
  const computedTotal = totalMarks ?? computeItemsTotal(questions);

  // Default passing marks to 40% if not provided
  const computedPassing =
    passingMarks ?? Math.floor(computedTotal * 0.4);

  const paperId = await generatePaperId();

  const paper = await QuestionPaper.create({
    paperId,
    title: title.trim(),
    subject: subject.trim(),
    duration,
    totalMarks: computedTotal,
    passingMarks: computedPassing,
    difficulty: difficulty || "Medium",
    instructions: instructions?.trim() || null,
    questions,
  });

  return paper;
};

// ── Update ────────────────────────────────────────────────────────────────────

export const updateQuestionPaperService = async (id, body) => {
  const paper = await QuestionPaper.findOne({ _id: id, isDeleted: false });

  if (!paper) throw new AppError("Question paper not found", 404);

  const {
    title,
    subject,
    duration,
    totalMarks,
    passingMarks,
    difficulty,
    instructions,
    questions,
    isActive,
  } = body;

  if (title !== undefined) paper.title = title.trim();
  if (subject !== undefined) paper.subject = subject.trim();
  if (duration !== undefined) paper.duration = duration;
  if (difficulty !== undefined) paper.difficulty = difficulty;
  if (instructions !== undefined) paper.instructions = instructions?.trim() || null;
  if (isActive !== undefined) paper.isActive = isActive;

  if (questions !== undefined) {
    paper.questions = questions;
    // Recalculate totalMarks when questions change (unless explicitly provided)
    paper.totalMarks = totalMarks ?? computeItemsTotal(questions);
    paper.passingMarks =
      passingMarks ?? Math.floor(paper.totalMarks * 0.4);
  } else {
    if (totalMarks !== undefined) paper.totalMarks = totalMarks;
    if (passingMarks !== undefined) paper.passingMarks = passingMarks;
  }

  await paper.save();
  return paper;
};

// ── Soft Delete ───────────────────────────────────────────────────────────────

export const softDeleteQuestionPaperService = async (id) => {
  const paper = await QuestionPaper.findOne({ _id: id, isDeleted: false });

  if (!paper) throw new AppError("Question paper not found", 404);

  paper.isDeleted = true;
  paper.isActive = false;
  await paper.save();

  return paper;
};

// ── Get All (Paginated) ───────────────────────────────────────────────────────

export const getAllQuestionPapersService = async (query = {}) => {
  const { page = 1, limit = 9, search, difficulty, status } = query;

  const filter = { isDeleted: false };

  if (difficulty && difficulty !== "All") filter.difficulty = difficulty;

  if (status && status !== "All") {
    filter.isActive = status === "Active";
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } },
      { paperId: { $regex: search, $options: "i" } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [data, total] = await Promise.all([
    QuestionPaper.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    QuestionPaper.countDocuments(filter),
  ]);

  return {
    papers: data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    },
  };
};

// ── Get By ID ─────────────────────────────────────────────────────────────────

export const getQuestionPaperByIdService = async (id) => {
  const paper = await QuestionPaper.findOne({ _id: id, isDeleted: false });

  if (!paper) throw new AppError("Question paper not found", 404);

  return paper;
};
