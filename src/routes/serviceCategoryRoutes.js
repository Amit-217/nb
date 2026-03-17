import express from "express";
import { body } from "express-validator";
import {
    createServiceCategory,
    getAllServiceCategories,
    updateServiceCategory,
    deleteServiceCategory
} from "../controllers/serviceCategoryController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(auth);

const validateServiceCategory = [
    body("name").notEmpty().withMessage("Service name is required"),
    body("code").notEmpty().withMessage("Service code is required"),
];

router.post("/", validateServiceCategory, createServiceCategory);
router.get("/", getAllServiceCategories);
router.put("/:id", validateServiceCategory, updateServiceCategory);
router.delete("/:id", deleteServiceCategory);

export default router;
