import Batch from "../models/batchModel.js";
import Course from "../models/courseModel.js";
import { generateBatchId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";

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

  const { batchName, startDate, endDate, status, isActive } = body;

  if (batchName) batch.batchName = batchName.trim();
  if (startDate) batch.startDate = startDate;
  if (endDate !== undefined) batch.endDate = endDate;
  if (status) batch.status = status;
  if (isActive !== undefined) batch.isActive = isActive;

  await batch.save();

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

export const permanentDeleteBatchService = async (batchId) => {
  const batch = await Batch.findOne({ batchId });

  if (!batch) {
    throw new AppError("Batch not found", 404);
  }

  await batch.deleteOne();

  return true;
};

export const getAllBatchesService = async () => {
  const batches = await Batch.find({ isDeleted: false })
    .populate("courseId", "courseName courseId")
    .sort({ createdAt: -1 });

  return batches;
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
