import TPIIVRReport from "../../models/reports/tpiIvr.js";
import Customer from "../../models/customerModel.js";
import AppError from "../../utils/AppError.js";
import { generateReportNo } from "../../utils/idGenerator.js";

export const createTPIIVRReportService = async (body) => {
    const { customerId } = body;
    if (!customerId) throw new AppError("Customer ID is required", 400);

    const customer = await Customer.findOne({ _id: customerId, isDeleted: { $ne: true } });
    if (!customer) throw new AppError("Customer not found", 404);
    if (!customer.shortCode) throw new AppError("Customer short code is missing. Please update the customer first.", 400);

    const irNo = await generateReportNo(customerId, "TPI-IVR", customer.shortCode);
    const report = await TPIIVRReport.create({ ...body, irNo });
    return report;
};

export const getAllTPIIVRReportsService = async (query = {}) => {
    const { page = 1, limit = 10, search, customerId, status } = query;
    const filter = { isDeleted: { $ne: true } };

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
    const report = await TPIIVRReport.findOne({ _id: reportId, isDeleted: { $ne: true } }).populate("customerId");
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};

export const updateTPIIVRReportService = async (reportId, body) => {
    const report = await TPIIVRReport.findOneAndUpdate({ _id: reportId, isDeleted: { $ne: true } }, body, { new: true, runValidators: true });
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};

export const deleteTPIIVRReportService = async (reportId) => {
    const report = await TPIIVRReport.findOneAndUpdate({ _id: reportId, isDeleted: { $ne: true } }, { isDeleted: true }, { new: true });
    if (!report) throw new AppError("TPI IVR Report not found", 404);
    return report;
};
