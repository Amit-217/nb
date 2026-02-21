import express from "express";
import { validate } from '../middleware/validate.js';
import {
  createBatchSchema,
  updateBatchSchema
} from '../validations/batchValidation.js';
import {
  createBatch,
  updateBatch,
  deleteBatch,
  permanentDeleteBatch,
  getAllBatches,
  getBatchById
} from "../controllers/batchController.js";

const router = express.Router();

router.post("/", validate(createBatchSchema), createBatch);
router.put("/:batchId", validate(updateBatchSchema), updateBatch);
router.delete("/:batchId", deleteBatch);
router.delete("/permanent/:batchId", permanentDeleteBatch);
router.get("/", getAllBatches);
router.get("/:batchId", getBatchById);

export default router;
