import express from "express";
import {
    createQuotation,
    getQuotations,
    getQuotationById,
    updateQuotation,
    deleteQuotation
} from "../../controllers/quotations/trainingController.js";

import { auth } from "../../middleware/authMiddleware.js";

const router = express.Router();

// Secure all quotation endpoints
router.use(auth);

router.post("/", createQuotation);
router.get("/", getQuotations);
router.get("/:id", getQuotationById);
router.patch("/:id", updateQuotation);
router.delete("/:id", deleteQuotation);

export default router;
