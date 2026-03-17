import express from "express";
import { body } from "express-validator";
import {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomer,
    deleteCustomer,
    getCustomerWorkOrders
} from "../controllers/customerController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

const validateCustomer = [
    body("companyName").notEmpty().withMessage("Company name is required"),
    body("contactPerson").notEmpty().withMessage("Contact person is required"),
    body("mobile").isLength({ min: 10, max: 10 }).withMessage("Mobile number must be exactly 10 digits"),
    body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email format"),
];

router.post("/", validateCustomer, createCustomer);
router.get("/", getAllCustomers);
router.get("/:id", getCustomerById);
router.put("/:id", validateCustomer, updateCustomer);
router.delete("/:id", deleteCustomer);
router.get("/:id/work-orders", getCustomerWorkOrders);

export default router;
