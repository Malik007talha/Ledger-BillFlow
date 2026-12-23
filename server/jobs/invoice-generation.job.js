import { generateDueInvoices } from '../services/billing.service.js';

export default { name: 'invoice-generation', schedule: '2-59/15 * * * *', run: () => generateDueInvoices() };
