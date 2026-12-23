import DataTable from '../common/DataTable';
import { Link } from 'react-router-dom';
import { date } from '../../utils/format';

export default function CustomerTable(props) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Name', (c) => <Link className="link" to={`/app/customers/${c._id}`}>{c.name}</Link>],
        ['Email', (c) => c.email],
        ['Company', (c) => c.company || '—'],
        ['Phone', (c) => c.phone || '—'],
        ['Added', (c) => date(c.createdAt)],
      ]}
    />
  );
}
