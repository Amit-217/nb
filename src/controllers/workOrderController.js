import catchAsync from "../utils/catchAsync.js";
import {
    createWorkOrderService,
    getAllWorkOrdersService,
    getWorkOrderByIdService,
    updateWorkOrderService,
    updateWorkOrderStatusService,
    deleteWorkOrderService
} from "../services/workOrderService.js";

export const createWorkOrder = catchAsync(async (req, res) => {
    const data = await createWorkOrderService(req.body);
    return res.status(201).json({
        success: true,
        message: "Work Order created successfully",
        data
    });
});

export const getAllWorkOrders = catchAsync(async (req, res) => {
    const result = await getAllWorkOrdersService(req.query);
    return res.json({
        success: true,
        message: "Work Orders fetched successfully",
        data: result.workOrders,
        pagination: result.pagination
    });
});

export const getWorkOrderById = catchAsync(async (req, res) => {
    const data = await getWorkOrderByIdService(req.params.id);
    return res.json({
        success: true,
        message: "Work Order fetched successfully",
        data
    });
});

export const updateWorkOrder = catchAsync(async (req, res) => {
    const data = await updateWorkOrderService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "Work Order updated successfully",
        data
    });
});

export const updateWorkOrderStatus = catchAsync(async (req, res) => {
    const data = await updateWorkOrderStatusService(req.params.id, req.body.status);
    return res.json({
        success: true,
        message: "Work Order status updated successfully",
        data
    });
});

export const deleteWorkOrder = catchAsync(async (req, res) => {
    await deleteWorkOrderService(req.params.id);
    return res.json({
        success: true,
        message: "Work Order deleted successfully",
        data: null
    });
});
