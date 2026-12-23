import { markOverdueInvoices } from '../services/invoice.service.js';

export default { name: 'overdue-invoice', schedule: '6-59/15 * * * *', run: () => markOverdueInvoices() };
