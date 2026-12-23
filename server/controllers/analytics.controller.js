import { dashboardStats, trends } from '../services/analytics.service.js';
import { ok } from '../utils/apiResponse.js';

export async function revenue(req, res) {
  const months = Math.min(24, Math.max(3, Number(req.query.months) || 12));
  const [stats, series] = await Promise.all([dashboardStats(req.businessId), trends(req.businessId, months)]);
  return ok(res, { stats, series });
}
