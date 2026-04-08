import Course from "../models/courseModel.js";
import { generateCourseId } from "../utils/idGenerator.js";
import Batch from "../models/batchModel.js";
import AppError from "../utils/AppError.js";

export const createCourseService = async (body) => {
  const { courseName, level, duration, fees } = body;

  const existing = await Course.findOne({
    courseName: courseName.trim(),
    isDeleted: false
  });

  if (existing) {
    throw new AppError("Course already exists", 400);
  }

  const courseId = await generateCourseId();

  const course = await Course.create({
    courseId,
    courseName: courseName.trim(),
    level,
    duration,
    fees
  });

  return course;
};

export const updateCourseService = async (courseId, body) => {
  const course = await Course.findOne({ courseId, isDeleted: false });

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const { courseName, level, duration, fees, isActive } = body;

  if (courseName) {
    course.courseName = courseName.trim();
  }

  if (level !== undefined) course.level = level;
  if (duration !== undefined) course.duration = duration;

  if (fees !== undefined) {
    course.fees = fees;
  }

  if (isActive !== undefined) course.isActive = isActive;

  await course.save();

  return course;
};

export const softDeleteCourseService = async (courseId) => {
  const course = await Course.findOne({ courseId, isDeleted: false });

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  course.isDeleted = true;
  course.isActive = false;

  await course.save();

  return course;
};

/* -------------------- GET ALL (Paginated) -------------------- */
export const getAllCoursesService = async (query = {}) => {
  const { page = 1, limit = 10, search, level, status } = query;

  const filter = { isDeleted: false };

  // 1. Level & Status filter
  if (level && level !== 'All') filter.level = level;
  if (status && status !== 'All') {
    filter.isActive = (status === 'Active');
  }

  // 2. Search filter (Regex)
  if (search) {
    filter.$or = [
      { courseName: { $regex: search, $options: 'i' } },
      { courseId: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Course.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Course.countDocuments(filter),
  ]);

  return {
    courses: data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    }
  };
};

export const getCourseByIdService = async (courseId) => {
  const course = await Course.findOne({
    courseId,
    isDeleted: false
  });

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  return course;
};

import Admission from "../models/admissionModel.js";

export const permanentDeleteCourseService = async (courseId) => {
  const course = await Course.findOne({ courseId });

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  // Check if used in Batch
  const batchExists = await Batch.findOne({ courseId: course._id });

  if (batchExists) {
    throw new AppError("Course is linked with batch. Cannot permanently delete.", 403);
  }

  // Check if used in Admissions
  const admissionExists = await Admission.findOne({ courseId: course._id, isDeleted: false });
  if (admissionExists) {
    throw new AppError("Course is linked with active admissions. Cannot permanently delete.", 403);
  }

  await course.deleteOne();

  return true;
};
