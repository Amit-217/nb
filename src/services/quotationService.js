import Quotation from "../models/quotationModel.js";
import AppError from "../utils/AppError.js";
import { generateQuotationNo } from "../utils/idGenerator.js";

export const createQuotationService = async (body) => {
    const quotationNo = await generateQuotationNo();
    const quotation = await Quotation.create({ ...body, quotationNo });
    return quotation;
};

export const getQuotationsService = async (query = {}) => {
    const { page = 1, limit = 10, customerId, status, search } = query;
    const filter = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;
    if (search) {
        filter.$or = [
            { quotationNo: { $regex: search, $options: "i" } },
            { subject: { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Quotation.find(filter)
            .populate("customerId", "companyName contactPerson mobile")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        Quotation.countDocuments(filter)
    ]);

    return {
        quotations: data,
        pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) }
    };
};

export const getQuotationByIdService = async (id) => {
    const quotation = await Quotation.findOne({ _id: id, isDeleted: false })
        .populate("customerId", "companyName contactPerson mobile email address gstNo");
    if (!quotation) throw new AppError("Quotation not found", 404);
    return quotation;
};

export const updateQuotationService = async (id, body) => {
    const quotation = await Quotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        body,
        { new: true, runValidators: true }
    );
    if (!quotation) throw new AppError("Quotation not found", 404);
    return quotation;
};

export const deleteQuotationService = async (id) => {
    const quotation = await Quotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!quotation) throw new AppError("Quotation not found", 404);
    return quotation;
};
