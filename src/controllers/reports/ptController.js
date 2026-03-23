import catchAsync from "../../utils/catchAsync.js";
import {
    createPTReportService,
    getAllPTReportsService,
    getPTReportByIdService,
    updatePTReportService,
    deletePTReportService,
} from "../../services/reports/ptService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createPTReportService(req.body);
    return res.status(201).json({
        success: true,
        message: "PT Report created successfully",
        data
    });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllPTReportsService(req.query);
    return res.json({
        success: true,
        message: "PT Reports fetched successfully",
        data: result.reports,
        pagination: result.pagination
    });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getPTReportByIdService(req.params.id);
    return res.json({
        success: true,
        message: "PT Report fetched successfully",
        data
    });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updatePTReportService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "PT Report updated successfully",
        data
    });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deletePTReportService(req.params.id);
    return res.json({
        success: true,
        message: "PT Report deleted successfully",
        data
    });
});
