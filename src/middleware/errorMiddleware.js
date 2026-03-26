import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

const sendErrorDev = (err, res) => {
    logger.error(`Error ${err.statusCode}: ${err.message}\nStack: ${err.stack}`);
    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        error: err,
        message: err.message,
        stack: err.stack,
    });
};

const sendErrorProd = (err, res) => {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
        const payload = {
            success: false,
            status: err.status,
            message: err.message,
        };

        if (err.fieldErrors) {
            payload.fieldErrors = err.fieldErrors;
        }

        res.status(err.statusCode).json(payload);
        // Programming or other unknown error: don't leak error details
    } else {
        logger.error('CRITICAL ERROR 💥:', err);
        res.status(500).json({
            success: false,
            status: 'error',
            message: 'Something went very wrong!',
        });
    }
};

const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // Handle Mongoose CastError (invalid ObjectId) in all environments
    if (err.name === 'CastError') {
        err = new AppError(`Invalid ${err.path}: "${err.value}". Please check the test ID.`, 400);
    }

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res);
    } else {
        // Mongoose duplicate key
        if (err.code === 11000) {
            const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
            const message = `Duplicate field value: ${value}. Please use another value!`;
            err = new AppError(message, 400);
        }
        // Mongoose validation error
        if (err.name === 'ValidationError') {
            const fieldErrors = Object.entries(err.errors).map(([path, value]) => ({
                path,
                message: value.message
            }));
            const message = `Invalid input data. ${fieldErrors
                .map(({ path, message: fieldMessage }) =>
                    fieldMessage.includes(path) ? fieldMessage : `${path}: ${fieldMessage}`
                )
                .join('. ')}`;
            err = new AppError(message, 400);
            err.fieldErrors = fieldErrors;
        }
        // JWT Errors
        if (err.name === 'JsonWebTokenError') err = new AppError('Invalid token. Please log in again!', 401);
        if (err.name === 'TokenExpiredError') err = new AppError('Your token has expired! Please log in again.', 401);

        sendErrorProd(err, res);
    }
};

export default globalErrorHandler;
