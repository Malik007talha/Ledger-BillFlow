import { Router } from 'express';
import * as c from '../controllers/portal.controller.js';
import * as s from '../validators/schemas.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { asyncHandler as h } from '../utils/asyncHandler.js';

const router = Router();
router.use(authenticate, requireRole('customer'));

router.get('/dashboard', h(c.dashboard));
router.get('/subscriptions', h(c.subscriptions));
router.post('/subscriptions/:id/cancel', h(c.cancel));
router.post('/subscriptions/:id/resume', h(c.resume));
router.get('/invoices', h(c.invoices));
router.get('/invoices/:id', h(c.invoice));
router.get('/invoices/:id/pdf', h(c.pdf));
router.post('/invoices/:id/pay', validate(s.checkout), h(c.pay));
router.post('/invoices/:id/confirm', validate(s.confirm), h(c.confirm));
router.get('/payments', h(c.payments));
router.get('/account', h(c.account));
router.put('/account/:id', validate(s.portalAccount), h(c.updateAccount));
router.delete('/account/:id/card', h(c.removeCard));

export default router;
