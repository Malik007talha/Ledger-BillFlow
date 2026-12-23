import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { date } from '../../utils/format';

export default function ReminderTable(props) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Customer', (r) => r.customerId?.name],
        ['Invoice', (r) => <Link className="link" to={`/app/invoices/${r.invoiceId?._id}`}>{r.invoiceId?.number}</Link>],
        ['Reminder', (r) => `#${r.stage + 1}`],
        ['Scheduled', (r) => date(r.scheduledFor)],
        ['Sent', (r) => date(r.sentAt)],
        ['Status', (r) => <span title={r.error}><StatusBadge status={r.status} /></span>],
      ]}
    />
  );
}
