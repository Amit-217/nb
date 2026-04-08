import express from "express";
import {
    createReport,
    getAllReports,
    getReportById,
    updateReport,
    deleteReport,
} from "../../controllers/reports/tpiIvrController.js";
import { auth, authorize } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(auth);

router.post("/", createReport);
router.get("/", getAllReports);
router.get("/:id", getReportById);
router.put("/:id", updateReport);
router.delete("/:id", authorize("ADMIN", "SUPER_ADMIN"), deleteReport);

export default router;
