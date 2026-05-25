import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import authRoutes from './routes/authRoute.js';
import userRoutes from './routes/userRoute.js';
import courseRoutes from './routes/courseRoute.js';
import batchRoutes from './routes/batchRoute.js';
import enquiryRoutes from './routes/enquiryRoute.js';
import officeAttendanceRoutes from './routes/officeAttendanceRoute.js';
import salaryConfigRoutes from './routes/salaryConfigRoute.js';
import overtimeRoutes from './routes/overtimeRoute.js';
import advanceRoutes from './routes/advanceRoute.js';
import salaryRecordRoutes from './routes/salaryRecordRoute.js';
import taskRoutes from './routes/taskRoute.js';
import taskUpdateRoutes from './routes/taskUpdateRoute.js';
import notificationRoutes from './routes/notificationRoute.js';
import studentRoutes from './routes/studentRoute.js';
import admissionRoutes from './routes/admissionRoute.js';
import feePaymentRoutes from './routes/feePaymentRoute.js';
import dashboardRoutes from './routes/dashboardRoute.js';
import customerRoutes from './routes/customerRoute.js';
import quotationRoutes from './routes/quotationRoute.js';
import invoiceRoutes from './routes/invoiceRoute.js';
import mptRoutes from './routes/reports/mptRoutes.js';
import ptRoutes from './routes/reports/ptRoutes.js';
import utRoutes from './routes/reports/utRoutes.js';
import vsscUtRoutes from './routes/reports/vsscUtRoutes.js';
import utgRoutes from './routes/reports/utgRoutes.js';
import tpiIvrRoutes from './routes/reports/tpiIvrRoutes.js';
import awsdRoutes from './routes/reports/awsdRoutes.js';
import publicReportRoutes from './routes/reports/publicReportRoutes.js';
import statesRoutes from './routes/statesRoute.js';
import serviceQuotationRoutes from './routes/quotations/serviceRoute.js';
import trainingQuotationRoutes from './routes/quotations/trainingRoute.js';
import questionPaperRoutes from './routes/questionPaperRoute.js';
import assignedTestRoutes from './routes/assignedTestRoute.js';
import studentTestRoutes from './routes/studentTestRoute.js';
import AppError from './utils/AppError.js';
import { authLimiter } from './middleware/rateLimitMiddleware.js';

import globalErrorHandler from './middleware/errorMiddleware.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin/attendance', officeAttendanceRoutes);
app.use('/api/admin/salary-config', salaryConfigRoutes);
app.use('/api/admin/overtime', overtimeRoutes);
app.use('/api/admin/advance', advanceRoutes);
app.use('/api/admin/salary-record', salaryRecordRoutes);
app.use('/api/admin/students', studentRoutes);
app.use('/api/admin/admissions', admissionRoutes);
app.use('/api/admin/fees', feePaymentRoutes);
app.use('/api/tasks', taskUpdateRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/states', statesRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/question-papers', questionPaperRoutes);
app.use('/api/assigned-tests', assignedTestRoutes);
app.use('/api/student', studentTestRoutes);
app.use('/api/quotations/service', serviceQuotationRoutes);
app.use('/api/quotations/training', trainingQuotationRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/public/reports', publicReportRoutes);
app.use('/api/reports/mpt', mptRoutes);
app.use('/api/reports/pt', ptRoutes);
app.use('/api/reports/ut', utRoutes);
app.use('/api/reports/vssc-ut', vsscUtRoutes);
app.use('/api/reports/utg', utgRoutes);
app.use('/api/reports/tpi-ivr', tpiIvrRoutes);
app.use('/api/reports/awsd', awsdRoutes);

// Catch unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
