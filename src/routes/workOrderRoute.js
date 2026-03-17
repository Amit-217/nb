import express from "express";
import { validate } from "../middleware/validate.js";
import {
    createWorkOrderSchema,
    updateWorkOrderSchema,
    updateWorkOrderStatusSchema
} from "../validations/workOrderValidation.js";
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

router.use(auth);

router.post("/", validate(createWorkOrderSchema), createWorkOrder);
router.get("/", getAllWorkOrders);
router.get("/:id", getWorkOrderById);
router.put("/:id", validate(updateWorkOrderSchema), updateWorkOrder);
router.patch("/:id/status", validate(updateWorkOrderStatusSchema), updateWorkOrderStatus);
router.delete("/:id", deleteWorkOrder);

export default router;
