import { Router } from 'express';
import * as c from '../controllers/subscription.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import * as s from '../validators/schemas.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/', asyncHandler(c.list));
router.post('/', validate(s.subscription), asyncHandler(c.create));
router.get('/:id', asyncHandler(c.get));
router.post('/:id/cancel', validate(s.cancel), asyncHandler(c.cancel));
router.post('/:id/resume', asyncHandler(c.resume));

export default router;
