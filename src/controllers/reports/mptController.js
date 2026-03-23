import catchAsync from "../../utils/catchAsync.js";
import {
    createMPTReportService,
    getAllMPTReportsService,
    getMPTReportByIdService,
    updateMPTReportService,
    deleteMPTReportService,
} from "../../services/reports/mptService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createMPTReportService(req.body);
    return res.status(201).json({
        success: true,
        message: "MPT Report created successfully",
        data
    });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllMPTReportsService(req.query);
    return res.json({
        success: true,
        message: "MPT Reports fetched successfully",
        data: result.reports,
        pagination: result.pagination
    });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getMPTReportByIdService(req.params.id);
    return res.json({
        success: true,
        message: "MPT Report fetched successfully",
        data
    });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateMPTReportService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "MPT Report updated successfully",
        data
    });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteMPTReportService(req.params.id);
    return res.json({
        success: true,
        message: "MPT Report deleted successfully",
        data
    });
});
