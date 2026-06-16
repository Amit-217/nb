import express from 'express';
import * as studentController from '../controllers/studentController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createStudentSchema, updateStudentSchema } from '../validations/studentValidation.js';

const router = express.Router();

router.use(auth);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/', validate(createStudentSchema), studentController.createStudent);
router.get('/', studentController.getStudents);
router.get('/:id', studentController.getStudentById);
router.put('/:id', validate(updateStudentSchema), studentController.updateStudent);
router.delete('/:id', studentController.deleteStudent);
router.patch('/:id/archive', studentController.archiveStudent);
router.patch('/:id/unarchive', studentController.unarchiveStudent);

export default router;
