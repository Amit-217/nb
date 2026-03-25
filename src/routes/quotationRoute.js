import express from "express";
import { auth } from "../middleware/authMiddleware.js";
import {
    createQuotation,
    getQuotations,
    getQuotationById,
    updateQuotation,
    deleteQuotation
} from "../controllers/quotationController.js";

const router = express.Router();

router.use(auth);

router.post("/", createQuotation);
router.get("/", getQuotations);
router.get("/:id", getQuotationById);
router.put("/:id", updateQuotation);
router.delete("/:id", deleteQuotation);

export default router;
