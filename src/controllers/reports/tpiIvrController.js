import catchAsync from "../../utils/catchAsync.js";
import {
    createTPIIVRReportService,
    getAllTPIIVRReportsService,
    getTPIIVRReportByIdService,
    updateTPIIVRReportService,
    deleteTPIIVRReportService,
} from "../../services/reports/tpiIvrService.js";

export const createReport = catchAsync(async (req, res) => {
    const data = await createTPIIVRReportService(req.body);
    return res.status(201).json({ success: true, message: "TPI IVR Report created successfully", data });
});

export const getAllReports = catchAsync(async (req, res) => {
    const result = await getAllTPIIVRReportsService(req.query);
    return res.json({ success: true, message: "TPI IVR Reports fetched successfully", data: result.reports, pagination: result.pagination });
});

export const getReportById = catchAsync(async (req, res) => {
    const data = await getTPIIVRReportByIdService(req.params.id);
    return res.json({ success: true, message: "TPI IVR Report fetched successfully", data });
});

export const updateReport = catchAsync(async (req, res) => {
    const data = await updateTPIIVRReportService(req.params.id, req.body);
    return res.json({ success: true, message: "TPI IVR Report updated successfully", data });
});

export const deleteReport = catchAsync(async (req, res) => {
    const data = await deleteTPIIVRReportService(req.params.id);
    return res.json({ success: true, message: "TPI IVR Report deleted successfully", data });
});
