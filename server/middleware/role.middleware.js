import { ApiError } from '../utils/apiResponse.js';

export const requireRole = (...roles) => (req, res, next) => (
  roles.includes(req.user.role) ? next() : next(new ApiError(403, 'You do not have access to this resource'))
);
