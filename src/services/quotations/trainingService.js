import TrainingQuotation from "../../models/quotations/trainingModel.js";
import AppError from "../../utils/AppError.js";
import { generateTrainingQuotationNo } from "../../utils/idGenerator.js";

export const createTrainingQuotation = async (body) => {
    const quotationNo = await generateTrainingQuotationNo();
    const quotation = await TrainingQuotation.create({ ...body, quotationNo });
    return quotation;
};

export const getTrainingQuotations = async (query = {}) => {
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
        TrainingQuotation.find(filter)
            .populate("customerId", "companyName contactPerson mobile")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        TrainingQuotation.countDocuments(filter)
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

export const getTrainingQuotationById = async (id) => {
    const quotation = await TrainingQuotation.findOne({ _id: id, isDeleted: false })
        .populate("customerId", "companyName contactPerson mobile email address gstNo");
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};

export const updateTrainingQuotation = async (id, body) => {
    const quotation = await TrainingQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        body,
        { new: true, runValidators: true }
    );
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};

export const deleteTrainingQuotation = async (id) => {
    const quotation = await TrainingQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};
