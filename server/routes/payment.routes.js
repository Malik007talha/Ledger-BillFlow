import { Router } from 'express';
import * as c from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/', asyncHandler(c.list));
router.get('/gateways', asyncHandler(c.gateways));
router.get('/:id', asyncHandler(c.get));

export default router;
