import { chargeNewInvoices } from '../services/billing.service.js';

export default { name: 'billing', schedule: '4-59/15 * * * *', run: () => chargeNewInvoices() };
