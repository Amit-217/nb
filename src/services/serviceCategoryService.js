import Service from "../models/serviceModel.js";
import WorkOrder from "../models/workOrderModel.js";
import AppError from "../utils/AppError.js";

export const createServiceCategoryService = async (body) => {
    const { name, code } = body;
    const upperCode = code.toUpperCase();

    const existingCategory = await Service.findOne({ code: upperCode, isDeleted: false });
    if (existingCategory) {
        throw new AppError("Service code already exists", 400);
    }

    const category = await Service.create({
        name,
        code: upperCode
    });
    return category;
};

export const getAllServiceCategoriesService = async () => {
    const categories = await Service.find({ isDeleted: false }).sort({ name: 1 });
    return categories;
};

export const updateServiceCategoryService = async (categoryId, body) => {
    const updateData = { ...body };
    if (updateData.code) {
         updateData.code = updateData.code.toUpperCase();
    }

    const category = await Service.findOneAndUpdate(
        { _id: categoryId, isDeleted: false },
        updateData,
        { new: true, runValidators: true }
    );

    if (!category) {
        throw new AppError("Service Category not found", 404);
    }
    return category;
};

export const deleteServiceCategoryService = async (categoryId) => {
    const isUsed = await WorkOrder.exists({ serviceCategoryId: categoryId, isDeleted: false });
    if (isUsed) {
        throw new AppError("Cannot delete Service Category as it is currently assigned to one or more Work Orders.", 400);
    }

    const category = await Service.findOneAndUpdate(
        { _id: categoryId, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );

    if (!category) {
        throw new AppError("Service Category not found", 404);
    }
    return category;
};
