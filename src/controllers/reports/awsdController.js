import catchAsync from "../../utils/catchAsync.js";
import {
    createAWSDReportService,
    getAllAWSDReportsService,
    getAWSDReportByIdService,
    updateAWSDReportService,
    deleteAWSDReportService,
} from "../../services/reports/awsdService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createAWSDReportService(req.body);
    return res.status(201).json({ success: true, message: "AWS D1.1 Report created successfully", data });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllAWSDReportsService(req.query);
    return res.json({ success: true, message: "AWS D1.1 Reports fetched successfully", data: result.reports, pagination: result.pagination });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getAWSDReportByIdService(req.params.id);
    return res.json({ success: true, message: "AWS D1.1 Report fetched successfully", data });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateAWSDReportService(req.params.id, req.body);
    return res.json({ success: true, message: "AWS D1.1 Report updated successfully", data });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteAWSDReportService(req.params.id);
    return res.json({ success: true, message: "AWS D1.1 Report deleted successfully", data });
});
