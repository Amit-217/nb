import catchAsync from "../../utils/catchAsync.js";
import {
    createUTReportService,
    getAllUTReportsService,
    getUTReportByIdService,
    updateUTReportService,
    deleteUTReportService,
} from "../../services/reports/utService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createUTReportService(req.body);
    return res.status(201).json({
        success: true,
        message: "UT Report created successfully",
        data
    });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllUTReportsService(req.query);
    return res.json({
        success: true,
        message: "UT Reports fetched successfully",
        data: result.reports,
        pagination: result.pagination
    });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getUTReportByIdService(req.params.id);
    return res.json({
        success: true,
        message: "UT Report fetched successfully",
        data
    });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateUTReportService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "UT Report updated successfully",
        data
    });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteUTReportService(req.params.id);
    return res.json({
        success: true,
        message: "UT Report deleted successfully",
        data
    });
});
