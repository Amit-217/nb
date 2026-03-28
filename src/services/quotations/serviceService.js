import ServiceQuotation from "../../models/quotations/serviceModel.js";
import AppError from "../../utils/AppError.js";
import { generateServiceQuotationNo } from "../../utils/idGenerator.js";

export const createServiceQuotation = async (body) => {
    const quotationNo = await generateServiceQuotationNo();
    const quotation = await ServiceQuotation.create({ ...body, quotationNo });
    return quotation;
};

export const getServiceQuotations = async (query = {}) => {
    const { page = 1, limit = 10, customerId, search } = query;
    const filter = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (search) {
        filter.$or = [
            { quotationNo: { $regex: search, $options: "i" } },
            { "contactPersons.name": { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        ServiceQuotation.find(filter)
            .populate("customerId", "companyName contactPerson mobile")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        ServiceQuotation.countDocuments(filter)
    ]);

    return {
        quotations: data,
        pagination: { 
            total, 
            page: Number(page), 
            limit: Number(limit), 
            totalPages: Math.ceil(total / limit) 
        }
    };
};

export const getServiceQuotationById = async (id) => {
    const quotation = await ServiceQuotation.findOne({ _id: id, isDeleted: false })
        .populate("customerId", "companyName contactPerson mobile email address gstNo");
    if (!quotation) throw new AppError("Service Quotation not found", 404);
    return quotation;
};

export const updateServiceQuotation = async (id, body) => {
    const quotation = await ServiceQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        body,
        { new: true, runValidators: true }
    );
    if (!quotation) throw new AppError("Service Quotation not found", 404);
    return quotation;
};

export const deleteServiceQuotation = async (id) => {
    const quotation = await ServiceQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!quotation) throw new AppError("Service Quotation not found", 404);
    return quotation;
};
