import express from "express";
import { validate } from "../middleware/validate.js";
import {
    createServiceCategorySchema,
    updateServiceCategorySchema
} from "../validations/serviceCategoryValidation.js";
import {
    createServiceCategory,
    getAllServiceCategories,
    updateServiceCategory,
    deleteServiceCategory
} from "../controllers/serviceCategoryController.js";
import { auth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(auth);

router.post("/", validate(createServiceCategorySchema), createServiceCategory);
router.get("/", getAllServiceCategories);
router.put("/:id", validate(updateServiceCategorySchema), updateServiceCategory);
router.delete("/:id", deleteServiceCategory);

export default router;
