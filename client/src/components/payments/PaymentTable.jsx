import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { money, date } from '../../utils/format';

export default function PaymentTable({ base, showCustomer, ...props }) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Date', (p) => (base ? <Link className="link" to={`${base}/${p._id}`}>{date(p.createdAt)}</Link> : date(p.createdAt))],
        ['Invoice', (p) => p.invoiceId?.number || '—'],
        ...(showCustomer ? [['Customer', (p) => p.customerId?.name]] : []),
        ['Method', (p) => <span className="capitalize">{p.gateway}</span>],
        ['Amount', (p) => money(p.amount, p.currency)],
        ['Status', (p) => <StatusBadge status={p.status} />],
      ]}
    />
  );
}
