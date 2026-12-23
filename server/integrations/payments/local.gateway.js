import { env } from '../../config/environment.js';
import { ApiError } from '../../utils/apiResponse.js';
import { PaymentGateway } from './paymentGateway.interface.js';

/**
 * Template for a local provider. It is deliberately NOT operational: request
 * formats, signing and verification differ per provider and must be written
 * from that provider's documentation. It never reports a payment as successful.
 */
export class LocalGateway extends PaymentGateway {
  get name() { return 'local'; }

  hasCredentials() { return Boolean(env.local.apiUrl && env.local.apiKey && env.local.secret); }

  // Change to hasCredentials() once the methods below are implemented and tested.
  isConfigured() { return false; }

  unavailable() {
    return new ApiError(501, this.hasCredentials()
      ? 'Local gateway credentials are present, but the provider adapter has not been implemented yet.'
      : 'Local gateway is not configured.');
  }

  async createCheckout() { throw this.unavailable(); }
  async chargeSaved() { throw this.unavailable(); }
  async retrieve() { throw this.unavailable(); }
  async cancel() { throw this.unavailable(); }
  parseWebhook() { throw this.unavailable(); }
}
