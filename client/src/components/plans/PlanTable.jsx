import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { money } from '../../utils/format';

export default function PlanTable(props) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Plan', (p) => <Link className="link" to={`/app/plans/${p._id}/edit`}>{p.name}</Link>],
        ['Price', (p) => `${money(p.amount, p.currency)} / ${p.interval}`],
        ['Trial', (p) => (p.trialDays ? `${p.trialDays} days` : 'None')],
        ['Subscribers', (p) => p.subscribers],
        ['Status', (p) => <StatusBadge status={p.status} />],
      ]}
    />
  );
}
