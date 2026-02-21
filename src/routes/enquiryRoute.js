import express from "express";
import { validate } from '../middleware/validate.js';
import {
  createEnquirySchema,
  updateEnquirySchema
} from '../validations/enquiryValidation.js';
import {
  createEnquiry,
  updateEnquiry,
  deleteEnquiry,
  getAllEnquiries,
  getEnquiryById,
} from "../controllers/enquiryController.js";

const router = express.Router();

router.post("/", validate(createEnquirySchema), createEnquiry);
router.put("/:enquiryId", validate(updateEnquirySchema), updateEnquiry);
router.delete("/:enquiryId", deleteEnquiry);
router.get("/", getAllEnquiries);
router.get("/:enquiryId", getEnquiryById);

export default router;
