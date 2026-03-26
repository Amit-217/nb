import AWSDReport from "../../models/reports/awsd.js";
import AppError from "../../utils/AppError.js";

export const createAWSDReportService = async (body) => {
    const report = await AWSDReport.create(body);
    return report;
};

export const getAllAWSDReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = {};

    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;

    if (search) {
        filter.$or = [
            { reportNo: { $regex: search, $options: "i" } },
            { project: { $regex: search, $options: "i" } },
            { weldIdentification: { $regex: search, $options: "i" } },
        ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        AWSDReport.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
        AWSDReport.countDocuments(filter),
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

export const getAWSDReportByIdService = async (reportId) => {
    const report = await AWSDReport.findById(reportId).populate("customerId");
    if (!report) throw new AppError("AWS D1.1 Report not found", 404);
    return report;
};

export const updateAWSDReportService = async (reportId, body) => {
    const report = await AWSDReport.findByIdAndUpdate(reportId, body, { new: true, runValidators: true });
    if (!report) throw new AppError("AWS D1.1 Report not found", 404);
    return report;
};

export const deleteAWSDReportService = async (reportId) => {
    const report = await AWSDReport.findByIdAndDelete(reportId);
    if (!report) throw new AppError("AWS D1.1 Report not found", 404);
    return report;
};
