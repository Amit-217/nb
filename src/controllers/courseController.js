import {
  createCourseService,
  updateCourseService,
  softDeleteCourseService,
  getAllCoursesService,
  getCourseByIdService,
  permanentDeleteCourseService,
} from "../services/courseService.js";
import catchAsync from '../utils/catchAsync.js';

export const createCourse = catchAsync(async (req, res) => {
  const data = await createCourseService(req.body);
  return res.status(201).json({
    success: true,
    message: "Course created successfully",
    data
  });
});

export const updateCourse = catchAsync(async (req, res) => {
  const data = await updateCourseService(
    req.params.courseId,
    req.body
  );
  return res.json({
    success: true,
    message: "Course updated successfully",
    data
  });
});

export const deleteCourse = catchAsync(async (req, res) => {
  const data = await softDeleteCourseService(
    req.params.courseId
  );
  return res.json({
    success: true,
    message: "Course deleted successfully",
    data
  });
});

export const getAllCourses = catchAsync(async (req, res) => {
  const result = await getAllCoursesService(req.query);
  return res.json({
    success: true,
    message: "Courses fetched successfully",
    data: result.courses,
    pagination: result.pagination
  });
});

export const getCourseById = catchAsync(async (req, res) => {
  const data = await getCourseByIdService(
    req.params.courseId
  );
  return res.json({
    success: true,
    message: "Course fetched successfully",
    data
  });
});

export const permanentDeleteCourse = catchAsync(async (req, res) => {
  await permanentDeleteCourseService(req.params.courseId);
  return res.json({
    success: true,
    message: "Course permanently deleted successfully",
    data: null
  });
});