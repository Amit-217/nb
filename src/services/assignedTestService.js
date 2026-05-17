import AssignedTest from "../models/assignedTestModel.js";
import { generateAssignId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";

// ── Create ────────────────────────────────────────────────────────────────────

export const createAssignedTestService = async (body, userId) => {
  const { questionPaper, batch, scheduledAt, duration, status } = body;

  const assignId = await generateAssignId();

  const assigned = await AssignedTest.create({
    assignId,
    questionPaper,
    batch,
    scheduledAt: new Date(scheduledAt),
    duration: duration || undefined,
    status: status || "Upcoming",
    createdBy: userId,
  });

  // Return populated
  return AssignedTest.findById(assigned._id)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status");
};

// ── Update ────────────────────────────────────────────────────────────────────

export const updateAssignedTestService = async (id, body) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false });

  if (!record) throw new AppError("Assigned test not found", 404);

  const { questionPaper, batch, scheduledAt, duration, status } = body;

  if (questionPaper !== undefined) record.questionPaper = questionPaper;
  if (batch !== undefined) record.batch = batch;
  if (scheduledAt !== undefined) record.scheduledAt = new Date(scheduledAt);
  if (duration !== undefined) record.duration = duration;
  if (status !== undefined) record.status = status;

  await record.save();

  return AssignedTest.findById(record._id)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status");
};

// ── Soft Delete ───────────────────────────────────────────────────────────────

export const deleteAssignedTestService = async (id) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false });

  if (!record) throw new AppError("Assigned test not found", 404);

  record.isDeleted = true;
  await record.save();

  return record;
};

// ── Get All (Paginated) ───────────────────────────────────────────────────────

export const getAllAssignedTestsService = async (query = {}) => {
  const { page = 1, limit = 15, search, status, batch } = query;

  const filter = { isDeleted: false };

  if (status && status !== "All") filter.status = status;
  if (batch && batch !== "All") filter.batch = batch;

  const skip = (Number(page) - 1) * Number(limit);

  let baseQuery = AssignedTest.find(filter)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status")
    .sort({ scheduledAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const [data, total] = await Promise.all([
    baseQuery,
    AssignedTest.countDocuments(filter),
  ]);

  // Apply search on populated fields (post-populate filter)
  const filtered = search
    ? data.filter((r) => {
        const s = search.toLowerCase();
        return (
          r.questionPaper?.title?.toLowerCase().includes(s) ||
          r.questionPaper?.paperId?.toLowerCase().includes(s) ||
          r.batch?.batchName?.toLowerCase().includes(s) ||
          r.assignId?.toLowerCase().includes(s)
        );
      })
    : data;

  return {
    tests: filtered,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    },
  };
};

// ── Get By ID ─────────────────────────────────────────────────────────────────

export const getAssignedTestByIdService = async (id) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false })
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty questions")
    .populate("batch", "batchId batchName status");

  if (!record) throw new AppError("Assigned test not found", 404);

  return record;
};
