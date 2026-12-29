import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const details = z.flattenError(result.error).fieldErrors;
    return next(new AppError(400, 'Invalid input', 'VALIDATION_ERROR', details));
  }

  req.body = result.data;
  next();
};
