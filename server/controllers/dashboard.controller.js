import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { dashboardStats } from '../services/analytics.service.js';
import { ok } from '../utils/apiResponse.js';

export async function overview(req, res) {
  const filter = { businessId: req.businessId };
  const [stats, invoices, payments] = await Promise.all([
    dashboardStats(req.businessId),
    Invoice.find(filter).populate('customerId', 'name').sort({ createdAt: -1 }).limit(6).lean(),
    Payment.find(filter).populate('customerId', 'name').sort({ createdAt: -1 }).limit(6).lean(),
  ]);
  return ok(res, { stats, recentInvoices: invoices, recentTransactions: payments });
}
