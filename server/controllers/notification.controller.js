import Notification from '../models/Notification.js';
import { ok } from '../utils/apiResponse.js';
import { paginate } from '../utils/paginate.js';

export async function list(req, res) {
  const { items, meta } = await paginate(Notification, { businessId: req.businessId }, req.query);
  return ok(res, items, { meta });
}
