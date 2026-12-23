import { Router } from 'express';
import * as c from '../controllers/auth.controller.js';
import * as s from '../validators/schemas.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.post('/register', authLimiter, validate(s.register), asyncHandler(c.register));
router.post('/login', authLimiter, validate(s.login), asyncHandler(c.login));
router.post('/forgot-password', authLimiter, validate(s.forgot), asyncHandler(c.forgotPassword));
router.post('/reset-password', authLimiter, validate(s.reset), asyncHandler(c.resetPassword));
router.get('/me', authenticate, c.me);
router.post('/logout', authenticate, asyncHandler(c.logout));
router.put('/profile', authenticate, validate(s.profile), asyncHandler(c.updateProfile));
router.put('/password', authLimiter, authenticate, validate(s.changePassword), asyncHandler(c.changePassword));

export default router;
