import Business from '../models/Business.js';
import Plan from '../models/Plan.js';
import Invoice from '../models/Invoice.js';
import { ok, ApiError } from '../utils/apiResponse.js';

export const get = async (req, res) => ok(res, await Business.findById(req.businessId));

export async function update(req, res) {
  const business = await Business.findById(req.businessId);
  if (req.body.currency !== business.currency) {
    const used = await Promise.all([Plan.exists({ businessId: business._id }), Invoice.exists({ businessId: business._id })]);
    if (used.some(Boolean)) throw new ApiError(409, 'Currency cannot change after plans or invoices exist');
  }
  business.set(req.body);
  await business.save();
  return ok(res, business);
}
