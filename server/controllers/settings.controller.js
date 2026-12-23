import { getSettings } from '../services/dunning.service.js';
import { gatewayStatus } from '../integrations/payments/paymentFactory.js';
import { mailConfigured } from '../config/mail.js';
import { ok } from '../utils/apiResponse.js';

export async function get(req, res) {
  const settings = await getSettings(req.businessId);
  return ok(res, { settings, integrations: { ...gatewayStatus(), email: mailConfigured } });
}

export async function update(req, res) {
  const settings = await getSettings(req.businessId);
  settings.set(req.body);
  await settings.save();
  return ok(res, settings);
}
