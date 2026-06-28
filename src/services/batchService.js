import Batch from "../models/batchModel.js";
import Course from "../models/courseModel.js";
import { generateBatchId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";
import { cascadeBatchCompletion } from "../utils/batchCascade.js";

export const createBatchService = async (body) => {
  const { batchName, courseId, startDate, endDate, status } = body;

  // Check course exists & active
  const course = await Course.findOne({
    courseId,
    isDeleted: false,
    isActive: true
  });

  if (!course) {
    throw new AppError("Valid active course not found", 404);
  }

  // Optional: prevent duplicate batch name under same course
  const existingBatch = await Batch.findOne({
    batchName: batchName.trim(),
    courseId: course._id,
    isDeleted: false
  });

  if (existingBatch) {
    throw new AppError("Batch already exists for this course", 400);
  }

  const batchId = await generateBatchId();

  const batch = await Batch.create({
    batchId,
    batchName: batchName.trim(),
    courseId: course._id,
    startDate,
    endDate,
    status
  });

  return batch;
};

export const updateBatchService = async (batchId, body) => {
  const batch = await Batch.findOne({
    batchId,
    isDeleted: false
  });

  if (!batch) {
    throw new AppError("Batch not found", 404);
  }

  const { batchName, startDate, endDate, isActive } = body;
  const previousStatus = batch.status;

  if (batchName) batch.batchName = batchName.trim();
  if (startDate) batch.startDate = startDate;
  if (endDate !== undefined) batch.endDate = endDate;
  if (isActive !== undefined) batch.isActive = isActive;

  // Always compute correct status from dates — ignore user-supplied status
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const finalStart = batch.startDate ? new Date(batch.startDate) : null;
  const finalEnd   = batch.endDate   ? new Date(batch.endDate)   : null;

  if (finalEnd && today > finalEnd) {
    batch.status   = 'Completed';
    batch.isActive = false;
  } else if (finalStart && today >= finalStart) {
    batch.status = 'Running';
  } else if (finalStart && today < finalStart) {
    batch.status = 'Upcoming';
  }

  await batch.save();

  // Cascade only on a fresh transition to Completed
  if (batch.status === 'Completed' && previousStatus !== 'Completed') {
    await cascadeBatchCompletion(batch._id);
  }

  return batch;
};

export const softDeleteBatchService = async (batchId) => {
  const batch = await Batch.findOne({
    batchId,
    isDeleted: false
  });

  if (!batch) {
    throw new AppError("Batch not found", 404);
  }

  batch.isDeleted = true;
  batch.isActive = false;

  await batch.save();

  return batch;
};

import Admission from "../models/admissionModel.js";

export const permanentDeleteBatchService = async (batchId) => {
  const batch = await Batch.findOne({ batchId });

  if (!batch) {
    throw new AppError("Batch not found", 404);
  }

  // Check if used in Admissions
  const admissionExists = await Admission.findOne({ batchId: batch._id, isDeleted: false });
  if (admissionExists) {
    throw new AppError("Batch is linked to active admissions. Cannot permanently delete.", 403);
  }

  await batch.deleteOne();

  return true;
};


/* -------------------- GET ALL (Paginated) -------------------- */
export const getAllBatchesService = async (query = {}) => {
  const { page = 1, limit = 10, search, status, courseId } = query;

  const filter = { isDeleted: false };

  // 1. Status filter
  if (status && status !== 'All') filter.status = status;

  // 2. Search filter (Regex)
  if (search) {
    filter.$or = [
      { batchName: { $regex: search, $options: 'i' } },
      { batchId: { $regex: search, $options: 'i' } },
    ];
  }

  // 3. Course filter
  if (courseId && courseId !== 'All') {
    const courseQuery = {
      isDeleted: false,
      $or: [
        { courseId },
        { _id: courseId },
      ],
    };

    const course = await Course.findOne(courseQuery);
    if (!course) {
      return {
        batches: [],
        pagination: {
          total: 0,
          page: Number(page),
          limit: Number(limit),
          totalPages: 0,
        }
      };
    }

    filter.courseId = course._id;
  }

  const skip = (page - 1) * limit;

  // Fetch batches and total first
  const [data, total] = await Promise.all([
    Batch.find(filter)
      .populate("courseId", "courseName courseId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Batch.countDocuments(filter),
  ]);

  // Then fetch admission counts for these batches
  let admissionCounts = [];
  if (data.length > 0) {
    admissionCounts = await Admission.aggregate([
      {
        $match: {
          isDeleted: false,
          status: { $in: ['Active', 'Completed'] },
          batchId: { $in: data.map(batch => batch._id) }
        }
      },
      {
        $group: {
          _id: '$batchId',
          studentCount: { $sum: 1 }
        }
      }
    ]);
  }

  // 3. Attach student count for each batch (using precomputed counts)
  const countMap = admissionCounts.reduce((map, entry) => {
    map[entry._id.toString()] = entry.studentCount;
    return map;
  }, {});

  const batchesWithCount = data.map(batch => ({
    ...batch.toObject(),
    studentCount: countMap[batch._id.toString()] || 0
  }));

  return {
    batches: batchesWithCount,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    }
  };
};

export const getBatchByIdService = async (batchId) => {
  const batch = await Batch.findOne({
    batchId,
    isDeleted: false
  }).populate("courseId", "courseName courseId");

  if (!batch) {
    throw new AppError("Batch not found", 404);
  }

  return batch;
};
