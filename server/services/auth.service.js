import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Business from '../models/Business.js';
import Customer from '../models/Customer.js';
import BusinessSettings from '../models/BusinessSettings.js';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/apiResponse.js';
import { sendTemplate } from './email.service.js';

export const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

export const signToken = (user) => jwt.sign(
  { sub: String(user._id), v: user.tokenVersion }, env.jwtSecret, { expiresIn: env.jwtExpiresIn },
);

export const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, businessId: u.businessId });

export async function registerMerchant({ name, email, password, businessName, currency }) {
  if (!env.allowRegistration) throw new ApiError(403, 'Registration is disabled');
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, password, role: 'merchant' });
  const business = await Business.create({ ownerId: user._id, name: businessName, email, currency });
  await BusinessSettings.create({ businessId: business._id });
  user.businessId = business._id;
  await user.save();
  await sendTemplate({
    template: 'welcome-email', to: email, subject: 'Welcome to Ledger BillFlow', businessId: business._id,
    data: { name, businessName, link: `${env.clientUrl}/app` },
  });
  return user;
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }

  if (user.role === 'customer') {
    const activeAccount = await Customer.exists({
      userId: user._id,
      archived: false,
      accountDisabled: { $ne: true },
        });

    if (!activeAccount) {
      throw new ApiError(
        403,
        'Your customer account is disabled. Please contact the business.'
      );
    }
  }

  return user;
}

/** Emails a single-use link. The token is never returned to the API caller. */
export async function sendPasswordLink(user, { hours = 1, subject = 'Reset your password' } = {}) {
  const token = crypto.randomBytes(32).toString('hex');
  user.resetTokenHash = sha256(token);
  user.resetTokenExpires = new Date(Date.now() + hours * 3_600_000);
  await user.save();
  const link = `${env.clientUrl}/reset-password?token=${token}`;
  const result = await sendTemplate({
    template: 'welcome-email', to: user.email, subject,
    data: { name: user.name, businessName: 'Ledger BillFlow', link },
  });
  if (result.status !== 'sent' && env.nodeEnv === 'development') {
    console.log(`[development only] password link for ${user.email}: ${link}`);
  }
  return result;
}

export async function resetPassword(token, password) {
  const user = await User.findOne({ resetTokenHash: sha256(token), resetTokenExpires: { $gt: new Date() } });
  if (!user) throw new ApiError(400, 'This link is invalid or has expired');
  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  user.tokenVersion += 1;
  await user.save();
  return user;
}
