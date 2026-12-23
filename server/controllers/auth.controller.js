import User from '../models/User.js';
import { env } from '../config/environment.js';
import * as auth from '../services/auth.service.js';
import { ok, ApiError } from '../utils/apiResponse.js';

const cookie = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: env.isProd ? 'none' : 'lax',
  path: '/',
};

function startSession(res, user, status = 200) {
  res.cookie('token', auth.signToken(user), { ...cookie, maxAge: 7 * 86_400_000 });
  return ok(res, auth.publicUser(user), { status });
}

export const register = async (req, res) => startSession(res, await auth.registerMerchant(req.body), 201);
export const login = async (req, res) => startSession(res, await auth.login(req.body));
export const me = (req, res) => ok(res, auth.publicUser(req.user));

export async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  res.clearCookie('token', cookie);
  return ok(res);
}

export async function forgotPassword(req, res) {
  const user = await User.findOne({ email: req.body.email });
  // Not awaited: the response must not reveal whether the account exists.
  if (user) auth.sendPasswordLink(user).catch((err) => console.error(err.message));
  return ok(res, null, { message: 'If that account exists, a reset link has been sent.' });
}

export async function resetPassword(req, res) {
  await auth.resetPassword(req.body.token, req.body.password);
  return ok(res, null, { message: 'Password updated. You can now sign in.' });
}

export async function updateProfile(req, res) {
  req.user.name = req.body.name;
  await req.user.save();
  return ok(res, auth.publicUser(req.user));
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = req.body.newPassword;
  user.tokenVersion += 1;
  await user.save();
  return startSession(res, user);
}
