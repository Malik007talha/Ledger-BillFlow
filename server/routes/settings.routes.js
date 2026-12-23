import { Router } from 'express';
import * as c from '../controllers/settings.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import * as s from '../validators/schemas.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/', asyncHandler(c.get));
router.put('/', validate(s.settings), asyncHandler(c.update));

export default router;
