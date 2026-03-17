import express from "express";
import { body } from "express-validator";
import {
    createWorkOrder,
    getAllWorkOrders,
    getWorkOrderById,
    updateWorkOrder,
    updateWorkOrderStatus,
    deleteWorkOrder
} from "../controllers/workOrderController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

const validateWorkOrder = [
    body("customerId").notEmpty().withMessage("Customer ID is required"),
    body("serviceCategoryId").notEmpty().withMessage("Service Category ID is required"),
    body("jobTitle").notEmpty().withMessage("Job title is required"),
    body("workDate").notEmpty().isISO8601().withMessage("Valid work date is required")
];

const validateUpdateWorkOrder = [
    body("jobTitle").optional().notEmpty().withMessage("Job title cannot be empty"),
    body("workDate").optional().isISO8601().withMessage("Valid work date is required")
];

router.post("/", validateWorkOrder, createWorkOrder);
router.get("/", getAllWorkOrders);
router.get("/:id", getWorkOrderById);
router.put("/:id", validateUpdateWorkOrder, updateWorkOrder);
router.patch("/:id/status", updateWorkOrderStatus);
router.delete("/:id", deleteWorkOrder);

export default router;
