import { portalService } from '../../services/customer.service';
import { usePagination } from '../../hooks/usePagination';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import PaymentTable from '../../components/payments/PaymentTable';

export default function InvoiceHistory() {
  const list = usePagination(portalService.payments);
  return (
    <>
      <PageHeader title="Payment history" />
      <PaymentTable rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}
