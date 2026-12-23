import { ApiError } from '../utils/apiResponse.js';

export const notFound = (req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));
