import catchAsync from "../../utils/catchAsync.js";
import {
    createVSSCUtReportService,
    getAllVSSCUtReportsService,
    getVSSCUtReportByIdService,
    updateVSSCUtReportService,
    deleteVSSCUtReportService,
} from "../../services/reports/vsscUtService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createVSSCUtReportService(req.body);
    return res.status(201).json({
        success: true,
        message: "VSSC UT Report created successfully",
        data
    });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllVSSCUtReportsService(req.query);
    return res.json({
        success: true,
        message: "VSSC UT Reports fetched successfully",
        data: result.reports,
        pagination: result.pagination
    });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getVSSCUtReportByIdService(req.params.id);
    return res.json({
        success: true,
        message: "VSSC UT Report fetched successfully",
        data
    });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateVSSCUtReportService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "VSSC UT Report updated successfully",
        data
    });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteVSSCUtReportService(req.params.id);
    return res.json({
        success: true,
        message: "VSSC UT Report deleted successfully",
        data
    });
});
