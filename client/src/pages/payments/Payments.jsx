import { paymentService } from '../../services/payment.service';
import { usePagination } from '../../hooks/usePagination';
import { PAYMENT_STATUSES } from '../../constants';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import Select from '../../components/common/Select';
import PaymentTable from '../../components/payments/PaymentTable';

export default function Payments() {
  const list = usePagination(paymentService.list);
  return (
    <>
      <PageHeader title="Payments">
        <Select aria-label="Status" placeholder="All statuses" options={PAYMENT_STATUSES} value={list.status} onChange={(e) => list.setStatus(e.target.value)} />
      </PageHeader>
      <PaymentTable base="/app/payments" showCustomer rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}
