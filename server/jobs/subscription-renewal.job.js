import { processEndings } from '../services/subscription.service.js';

export default { name: 'subscription-renewal', schedule: '*/15 * * * *', run: () => processEndings() };
