import PTReport from "../../models/reports/pt.js";
import AppError from "../../utils/AppError.js";

export const createPTReportService = async (body) => {
    const report = await PTReport.create(body);
    return report;
};

export const getAllPTReportsService = async (query = {}) => {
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
        PTReport.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        PTReport.countDocuments(filter)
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

export const getPTReportByIdService = async (reportId) => {
    const report = await PTReport.findById(reportId).populate("customerId");
    if (!report) {
        throw new AppError("PT Report not found", 404);
    }
    return report;
};

export const updatePTReportService = async (reportId, body) => {
    const report = await PTReport.findByIdAndUpdate(
        reportId,
        body,
        { new: true, runValidators: true }
    );
    if (!report) {
        throw new AppError("PT Report not found", 404);
    }
    return report;
};

export const deletePTReportService = async (reportId) => {
    const report = await PTReport.findByIdAndDelete(reportId);
    if (!report) {
        throw new AppError("PT Report not found", 404);
    }
    return report;
};
