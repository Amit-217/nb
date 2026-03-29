import express from "express";
import { getReportById as getMPTReport } from "../../controllers/reports/mptController.js";
import { getReportById as getPTReport } from "../../controllers/reports/ptController.js";
import { getReportById as getUTReport } from "../../controllers/reports/utController.js";
import { getReportById as getVSSCUTReport } from "../../controllers/reports/vsscUtController.js";
import { getReportById as getUTGReport } from "../../controllers/reports/utgController.js";
import { getReportById as getTPIIVRReport } from "../../controllers/reports/tpiIvrController.js";
import { getReportById as getAWSDReport } from "../../controllers/reports/awsdController.js";

const router = express.Router();

// Public read-only endpoints — no auth required
router.get("/mpt/:id", getMPTReport);
router.get("/pt/:id", getPTReport);
router.get("/ut/:id", getUTReport);
router.get("/vssc-ut/:id", getVSSCUTReport);
router.get("/utg/:id", getUTGReport);
router.get("/tpi-ivr/:id", getTPIIVRReport);
router.get("/awsd/:id", getAWSDReport);

export default router;
