import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoiceService } from '../../services/invoice.service';
import { usePagination } from '../../hooks/usePagination';
import { useAction } from '../../hooks/useAction';
import { INVOICE_STATUSES } from '../../constants';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InvoiceTable from '../../components/invoices/InvoiceTable';
import InvoiceForm from '../../components/invoices/InvoiceForm';

export default function Invoices() {
  const list = usePagination(invoiceService.list);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { run } = useAction();
  return (
    <>
      <PageHeader title="Invoices"><Button onClick={() => setOpen(true)}>New one-off invoice</Button></PageHeader>
      <div className="mb-3 flex flex-wrap gap-2">
        <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search invoice number" />
        <div className="w-40"><Select aria-label="Status" placeholder="All statuses" options={INVOICE_STATUSES} value={list.status} onChange={(e) => list.setStatus(e.target.value)} /></div>
      </div>
      <InvoiceTable showCustomer rows={list.data} loading={list.loading} error={list.error} onRetry={list.reload} />
      <Pagination meta={list.meta} onPage={list.setPage} />
      {open && (
        <Modal title="New invoice" onClose={() => setOpen(false)}>
          <InvoiceForm onSubmit={(v) => run(() => invoiceService.create(v), 'Draft created', (r) => navigate(`/app/invoices/${r.data._id}`))} />
        </Modal>
      )}
    </>
  );
}
