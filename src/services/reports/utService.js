import UTReport from "../../models/reports/ut.js";
import AppError from "../../utils/AppError.js";

export const createUTReportService = async (body) => {
    const report = await UTReport.create(body);
    return report;
};

export const getAllUTReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = {};
    
    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;

    if (search) {
        filter.$or = [
            { reportNo: { $regex: search, $options: "i" } },
            { "jobDetails.customer": { $regex: search, $options: "i" } },
            { "jobDetails.client": { $regex: search, $options: "i" } },
            { "jobDetails.project": { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        UTReport.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        UTReport.countDocuments(filter)
    ]);

    return {
        reports: data,
        pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getUTReportByIdService = async (reportId) => {
    const report = await UTReport.findById(reportId).populate("customerId");
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};

export const updateUTReportService = async (reportId, body) => {
    const report = await UTReport.findByIdAndUpdate(
        reportId,
        body,
        { new: true, runValidators: true }
    );
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};

export const deleteUTReportService = async (reportId) => {
    const report = await UTReport.findByIdAndDelete(reportId);
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};
