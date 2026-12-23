import { Router } from 'express';
import * as c from '../controllers/dunning.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/reminders', asyncHandler(c.reminders));
router.get('/attempts', asyncHandler(c.attempts));
router.get('/queue', asyncHandler(c.queue));

export default router;
