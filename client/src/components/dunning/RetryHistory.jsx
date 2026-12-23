import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import { date } from '../../utils/format';

export default function RetryHistory(props) {
  return (
    <DataTable
      {...props}
      columns={[
        ['Date', (a) => date(a.createdAt)],
        ['Invoice', (a) => a.invoiceId?.number || '—'],
        ['Attempt', (a) => `#${a.attemptNumber} (${a.trigger})`],
        ['Result', (a) => <StatusBadge status={a.status} />],
        ['Reason', (a) => a.failureReason || '—'],
        ['Next retry', (a) => date(a.nextRetryAt)],
      ]}
    />
  );
}
