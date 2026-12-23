import { processRetries, reconcileAttempts } from '../services/payment.service.js';

export default {
  name: 'payment-retry',
  schedule: '8-59/15 * * * *',
  run: async () => { await reconcileAttempts(); await processRetries(); },
};
