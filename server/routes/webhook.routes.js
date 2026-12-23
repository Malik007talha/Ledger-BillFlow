import express, { Router } from 'express';
import { stripeWebhook } from '../controllers/webhook.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
// Signature verification needs the untouched request body.
router.post('/stripe', express.raw({ type: 'application/json' }), asyncHandler(stripeWebhook));

export default router;
