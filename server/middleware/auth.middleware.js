import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) throw new ApiError(401, 'Please sign in');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Your session has expired');
  }
  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.v) throw new ApiError(401, 'Your session has expired');
  req.user = user;
  next();
});

/** Cross-site forms cannot set custom headers, which blocks CSRF alongside SameSite cookies. */
export function requireAjax(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.get('x-requested-with')) return next();
  return next(new ApiError(403, 'Missing request header'));
}
