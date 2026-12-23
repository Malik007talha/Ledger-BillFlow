import { sendDueReminders, applyFinalActions } from '../services/dunning.service.js';

export default {
  name: 'dunning-reminder',
  schedule: '10-59/15 * * * *',
  run: async () => { await sendDueReminders(); await applyFinalActions(); },
};
