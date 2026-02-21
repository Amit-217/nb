import express from "express";
import { validate } from '../middleware/validate.js';
import {
  createCourseSchema,
  updateCourseSchema
} from '../validations/courseValidation.js';
import {
  createCourse,
  updateCourse,
  deleteCourse,
  getAllCourses,
  getCourseById,
  permanentDeleteCourse,
} from "../controllers/courseController.js";

const router = express.Router();

router.post("/", validate(createCourseSchema), createCourse);
router.put("/:courseId", validate(updateCourseSchema), updateCourse);
router.delete("/:courseId", deleteCourse);
router.delete("/permanent/:courseId", permanentDeleteCourse);
router.get("/", getAllCourses);
router.get("/:courseId", getCourseById);

export default router;
