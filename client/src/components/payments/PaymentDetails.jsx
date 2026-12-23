import { Link } from 'react-router-dom';
import { money, date } from '../../utils/format';
import PageHeader from '../common/PageHeader';
import Details from '../common/Details';
import StatusBadge from '../common/StatusBadge';
import RetryHistory from '../dunning/RetryHistory';

export default function PaymentDetails({ payment: p, attempts }) {
  return (
    <>
      <PageHeader title="Payment" />
      <Details items={[
        ['Status', <StatusBadge status={p.status} />],
        ['Amount', money(p.amount, p.currency)],
        p.refundedAmount > 0 && ['Refunded', money(p.refundedAmount, p.currency)],
        ['Method', p.gateway],
        ['Transaction reference', p.transactionRef],
        ['Customer', p.customerId?.name],
        ['Invoice', <Link className="link" to={`/app/invoices/${p.invoiceId?._id}`}>{p.invoiceId?.number}</Link>],
        ['Created', date(p.createdAt)],
        ['Paid', date(p.paidAt)],
        p.failureReason && ['Failure reason', p.failureReason],
        p.note && ['Note', p.note],
      ]} />
      <h2 className="mb-2 mt-6 text-sm font-semibold">Automatic card attempts for this invoice</h2>
      <RetryHistory rows={attempts.map((a) => ({ ...a, invoiceId: p.invoiceId }))} empty="No automatic attempts." />
    </>
  );
}
