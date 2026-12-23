import { StripeGateway } from './stripe.gateway.js';
import { LocalGateway } from './local.gateway.js';
import { ApiError } from '../../utils/apiResponse.js';

const gateways = { stripe: new StripeGateway(), local: new LocalGateway() };

export function getGateway(name = 'stripe') {
  if (!gateways[name]) throw new ApiError(400, 'Unknown payment gateway');
  return gateways[name];
}

export const gatewayStatus = () => ({
  stripe: gateways.stripe.isConfigured(),
  local: gateways.local.isConfigured(),
});
