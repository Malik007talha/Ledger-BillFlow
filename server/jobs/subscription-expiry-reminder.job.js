import { processExpiryReminders } from '../services/subscription.service.js';

export default {
  name: 'subscription-expiry-reminder',
  schedule: '0 * * * *',
  run: () => processExpiryReminders(),
};
