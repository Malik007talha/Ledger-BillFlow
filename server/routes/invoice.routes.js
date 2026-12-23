import { Router } from 'express';
import * as c from '../controllers/invoice.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import * as s from '../validators/schemas.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { businessAccess } from '../middleware/businessAccess.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('merchant'), businessAccess);

router.get('/', asyncHandler(c.list));
router.post('/', validate(s.invoice), asyncHandler(c.create));
router.get('/:id', asyncHandler(c.get));
router.get('/:id/pdf', asyncHandler(c.pdf));
router.post('/:id/finalize', asyncHandler(c.finalize));
router.post('/:id/cancel', asyncHandler(c.cancel));
router.post('/:id/email', asyncHandler(c.email));
router.post('/:id/mark-paid', validate(s.manualPayment), asyncHandler(c.markPaid));

export default router;
