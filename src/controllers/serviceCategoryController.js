import catchAsync from "../utils/catchAsync.js";
import {
    createServiceCategoryService,
    getAllServiceCategoriesService,
    updateServiceCategoryService,
    deleteServiceCategoryService
} from "../services/serviceCategoryService.js";

export const createServiceCategory = catchAsync(async (req, res) => {
    const data = await createServiceCategoryService(req.body);
    return res.status(201).json({
        success: true,
        message: "Service Category created successfully",
        data
    });
});

export const getAllServiceCategories = catchAsync(async (req, res) => {
    const data = await getAllServiceCategoriesService();
    return res.json({
        success: true,
        message: "Service Categories fetched successfully",
        data
    });
});

export const updateServiceCategory = catchAsync(async (req, res) => {
    const data = await updateServiceCategoryService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "Service Category updated successfully",
        data
    });
});

export const deleteServiceCategory = catchAsync(async (req, res) => {
    const data = await deleteServiceCategoryService(req.params.id);
    return res.json({
        success: true,
        message: "Service Category deleted successfully",
        data
    });
});
