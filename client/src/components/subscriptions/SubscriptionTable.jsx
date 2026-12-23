import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { money, date } from '../../utils/format';

export default function SubscriptionTable(props) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Customer', (s) => <Link className="link" to={`/app/subscriptions/${s._id}`}>{s.customerId?.name}</Link>],
        ['Plan', (s) => s.planId?.name],
        ['Price', (s) => `${money(s.amount, s.currency)} / ${s.interval}`],
        ['Next billing', (s) => (s.cancelAtPeriodEnd ? `Ends ${date(s.currentPeriodEnd)}` : date(s.nextBillingDate))],
        ['Status', (s) => <StatusBadge status={s.status} />],
      ]}
    />
  );
}
