import UTReport from "../../models/reports/ut.js";
import Customer from "../../models/customerModel.js";
import AppError from "../../utils/AppError.js";
import { generateReportNo } from "../../utils/idGenerator.js";

export const createUTReportService = async (body) => {
    const { customerId } = body;
    if (!customerId) throw new AppError("Customer ID is required", 400);

    const customer = await Customer.findOne({ _id: customerId, isDeleted: { $ne: true } });
    if (!customer) throw new AppError("Customer not found", 404);
    if (!customer.shortCode) throw new AppError("Customer short code is missing. Please update the customer first.", 400);

    const reportNo = await generateReportNo(customerId, "UT", customer.shortCode);
    const report = await UTReport.create({ ...body, reportNo });
    return report;
};

export const getAllUTReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = { isDeleted: { $ne: true } };
    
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
    const report = await UTReport.findOne({ _id: reportId, isDeleted: { $ne: true } }).populate("customerId");
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};

export const updateUTReportService = async (reportId, body) => {
    const report = await UTReport.findOneAndUpdate({ _id: reportId, isDeleted: { $ne: true } }, body,
        { new: true, runValidators: true }
    );
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};

export const deleteUTReportService = async (reportId) => {
    const report = await UTReport.findOneAndUpdate({ _id: reportId, isDeleted: { $ne: true } }, { isDeleted: true }, { new: true });
    if (!report) {
        throw new AppError("UT Report not found", 404);
    }
    return report;
};
