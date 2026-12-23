import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { money, date } from '../../utils/format';

export default function InvoiceTable({ base = '/app/invoices', showCustomer, ...props }) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Invoice', (i) => <Link className="link" to={`${base}/${i._id}`}>{i.number}</Link>],
        ...(showCustomer ? [['Customer', (i) => i.customerId?.name]] : []),
        ['Issued', (i) => date(i.issueDate)],
        ['Due', (i) => date(i.dueDate)],
        ['Total', (i) => money(i.total, i.currency)],
        ['Status', (i) => <StatusBadge status={i.status} />],
      ]}
    />
  );
}
