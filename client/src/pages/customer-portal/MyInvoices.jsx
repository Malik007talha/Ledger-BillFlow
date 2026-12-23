import { portalService } from '../../services/customer.service';
import { usePagination } from '../../hooks/usePagination';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import InvoiceTable from '../../components/invoices/InvoiceTable';

export default function MyInvoices() {
  const list = usePagination(portalService.invoices);
  return (
    <>
      <PageHeader title="My invoices" />
      <InvoiceTable base="/portal/invoices" rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} />
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}
