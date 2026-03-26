import UTGReport from "../../models/reports/utg.js";
import AppError from "../../utils/AppError.js";

export const createUTGReportService = async (body) => {
    const report = await UTGReport.create(body);
    return report;
};

export const getAllUTGReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = {};

    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;

    if (search) {
        filter.$or = [
            { reportNo: { $regex: search, $options: "i" } },
            { "jobDetails.customer": { $regex: search, $options: "i" } },
        ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        UTGReport.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
        UTGReport.countDocuments(filter),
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

export const getUTGReportByIdService = async (reportId) => {
    const report = await UTGReport.findById(reportId).populate("customerId");
    if (!report) throw new AppError("UTG Report not found", 404);
    return report;
};

export const updateUTGReportService = async (reportId, body) => {
    const report = await UTGReport.findByIdAndUpdate(reportId, body, { new: true, runValidators: true });
    if (!report) throw new AppError("UTG Report not found", 404);
    return report;
};

export const deleteUTGReportService = async (reportId) => {
    const report = await UTGReport.findByIdAndDelete(reportId);
    if (!report) throw new AppError("UTG Report not found", 404);
    return report;
};
