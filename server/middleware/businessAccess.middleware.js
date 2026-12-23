import { ApiError } from '../utils/apiResponse.js';

/** Every merchant query is scoped by req.businessId, taken from the account, never from input. */
export function businessAccess(req, res, next) {
  if (!req.user.businessId) return next(new ApiError(403, 'No business is linked to this account'));
  req.businessId = req.user.businessId;
  return next();
}
