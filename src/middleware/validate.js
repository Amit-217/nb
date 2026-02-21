import AppError from '../utils/AppError.js';

export const validate = (schema) => (req, res, next) => {
    try {
        schema.parse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        next();
    } catch (error) {
        if (error.name === 'ZodError') {
            const issues = error.errors || error.issues;
            const errorMessage = issues.map((err) => `${err.path.join('.')}: ${err.message}`).join(', ');
            return next(new AppError(`Validation failed: ${errorMessage}`, 400));
        }
        next(error);
    }
};
