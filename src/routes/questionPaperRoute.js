import express from "express";
import { validate } from "../middleware/validate.js";
import {
  createQuestionPaperSchema,
  updateQuestionPaperSchema,
} from "../validations/questionPaperValidation.js";
import {
  createQuestionPaper,
  updateQuestionPaper,
  deleteQuestionPaper,
  getAllQuestionPapers,
  getQuestionPaperById,
} from "../controllers/questionPaperController.js";
import { auth, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(auth);

router.get("/", getAllQuestionPapers);
router.get("/:id", getQuestionPaperById);
router.post(
  "/",
  authorize("ADMIN", "SUPER_ADMIN"),
  validate(createQuestionPaperSchema),
  createQuestionPaper
);
router.put(
  "/:id",
  authorize("ADMIN", "SUPER_ADMIN"),
  validate(updateQuestionPaperSchema),
  updateQuestionPaper
);
router.delete("/:id", authorize("ADMIN", "SUPER_ADMIN"), deleteQuestionPaper);

export default router;
