import TPIIVRReport from "../../models/reports/tpiIvr.js";
import AppError from "../../utils/AppError.js";

export const createTPIIVRReportService = async (body) => {
    const report = await TPIIVRReport.create(body);
    return report;
};

export const getAllTPIIVRReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = {};

    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;

    if (search) {
        filter.$or = [
            { irNo: { $regex: search, $options: "i" } },
            { client: { $regex: search, $options: "i" } },
            { project: { $regex: search, $options: "i" } },
        ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        TPIIVRReport.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
        TPIIVRReport.countDocuments(filter),
    ]);

    return {
        reports: data,
        pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit),
        },
    };
};

export const getTPIIVRReportByIdService = async (reportId) => {
    const report = await TPIIVRReport.findById(reportId).populate("customerId");
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};

export const updateTPIIVRReportService = async (reportId, body) => {
    const report = await TPIIVRReport.findByIdAndUpdate(reportId, body, { new: true, runValidators: true });
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};

export const deleteTPIIVRReportService = async (reportId) => {
    const report = await TPIIVRReport.findByIdAndDelete(reportId);
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};
