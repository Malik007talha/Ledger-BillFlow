import rateLimit from 'express-rate-limit';

const make = (limit) => rateLimit({
  windowMs: 15 * 60_000,
  limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Try again shortly.' },
});

export const apiLimiter = make(600);
export const authLimiter = make(20);
