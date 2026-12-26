import { Router } from 'express';
import * as c from '../controllers/customer.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import * as s from '../validators/schemas.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/', asyncHandler(c.list));
router.post('/', validate(s.customerCreate), asyncHandler(c.create));
router.get('/:id', asyncHandler(c.get));
router.put('/:id', validate(s.customer), asyncHandler(c.update));
router.delete('/:id', asyncHandler(c.archive));
router.post('/:id/restore', asyncHandler(c.restore));
router.post('/:id/disable', asyncHandler(c.disableAccount));
router.post('/:id/enable', asyncHandler(c.enableAccount));

export default router;
