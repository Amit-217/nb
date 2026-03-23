import express from "express";
import { validate } from "../middleware/validate.js";
import {
    createCustomerSchema,
    updateCustomerSchema
} from "../validations/customerValidation.js";
import {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
} from "../controllers/customerController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(auth);

router.post("/", validate(createCustomerSchema), createCustomer);
router.get("/", getAllCustomers);
router.get("/:id", getCustomerById);
router.put("/:id", validate(updateCustomerSchema), updateCustomer);
router.delete("/:id", deleteCustomer);

export default router;
