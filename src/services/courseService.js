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

export const getAllCoursesService = async () => {
  const courses = await Course.find({ isDeleted: false })
    .sort({ createdAt: -1 });

  return courses;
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

  await course.deleteOne();

  return true;
};
