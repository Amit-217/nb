import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import authRoutes from './routes/authRoute.js';
import userRoutes from './routes/userRoute.js';
import courseRoutes from './routes/courseRoute.js';
import batchRoutes from './routes/batchRoute.js';
import enquiryRoutes from './routes/enquiryRoute.js';
import AppError from './utils/AppError.js';

import globalErrorHandler from './middleware/errorMiddleware.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Catch unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
