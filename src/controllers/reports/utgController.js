import catchAsync from "../../utils/catchAsync.js";
import {
    createUTGReportService,
    getAllUTGReportsService,
    getUTGReportByIdService,
    updateUTGReportService,
    deleteUTGReportService,
} from "../../services/reports/utgService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createUTGReportService(req.body);
    return res.status(201).json({ success: true, message: "UTG Report created successfully", data });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllUTGReportsService(req.query);
    return res.json({ success: true, message: "UTG Reports fetched successfully", data: result.reports, pagination: result.pagination });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getUTGReportByIdService(req.params.id);
    return res.json({ success: true, message: "UTG Report fetched successfully", data });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateUTGReportService(req.params.id, req.body);
    return res.json({ success: true, message: "UTG Report updated successfully", data });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteUTGReportService(req.params.id);
    return res.json({ success: true, message: "UTG Report deleted successfully", data });
});
