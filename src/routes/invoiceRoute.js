import express from "express";
import { auth } from "../middleware/authMiddleware.js";
import {
    createInvoice,
    getInvoices,
    getInvoiceById,
    updateInvoice,
    deleteInvoice
} from "../controllers/invoiceController.js";

const router = express.Router();

router.use(auth);

router.post("/", createInvoice);
router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.put("/:id", updateInvoice);
router.delete("/:id", deleteInvoice);

export default router;
