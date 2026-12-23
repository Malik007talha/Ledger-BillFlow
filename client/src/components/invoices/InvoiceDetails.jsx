import { useState } from 'react';
import { invoiceService } from '../../services/invoice.service';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../common/PageHeader';
import Button from '../common/Button';
import Modal from '../common/Modal';
import Input from '../common/Input';
import ConfirmDialog from '../common/ConfirmDialog';
import InvoicePreview from './InvoicePreview';
import PaymentTable from '../payments/PaymentTable';
import ReminderTable from '../dunning/ReminderTable';

export default function InvoiceDetails({ invoice: i, payments, reminders, reload }) {
  const [modal, setModal] = useState(null);
  const [note, setNote] = useState('');
  const { busy, run } = useAction();
  const done = async () => { setModal(null); await reload(); };
  const open = ['pending', 'overdue', 'failed'].includes(i.status);
  return (
    <>
      <PageHeader title="Invoice">
        <Button variant="secondary" onClick={() => run(() => invoiceService.pdf(i._id, `${i.number}.pdf`))}>Download PDF</Button>
        {i.status === 'draft' && <Button busy={busy} onClick={() => run(() => invoiceService.finalize(i._id), 'Invoice issued', done)}>Issue invoice</Button>}
        {!['draft', 'cancelled'].includes(i.status) && <Button variant="secondary" busy={busy} onClick={() => run(() => invoiceService.email(i._id), true, done)}>Email</Button>}
        {open && <Button variant="secondary" onClick={() => setModal('paid')}>Record payment</Button>}
        {(open || i.status === 'draft') && <Button variant="danger" onClick={() => setModal('cancel')}>Cancel invoice</Button>}
      </PageHeader>
      <InvoicePreview invoice={i} to={`${i.customerId?.name} (${i.customerId?.email})`} />
      <h2 className="mb-2 mt-6 text-sm font-semibold">Payments</h2>
      <PaymentTable base="/app/payments" rows={payments.map((p) => ({ ...p, invoiceId: i }))} empty="No payments yet." />
      {reminders.length > 0 && (
        <>
          <h2 className="mb-2 mt-6 text-sm font-semibold">Reminders</h2>
          <ReminderTable rows={reminders.map((r) => ({ ...r, invoiceId: i, customerId: i.customerId }))} />
        </>
      )}
      {modal === 'paid' && (
        <Modal title="Record an offline payment" onClose={() => setModal(null)}>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); run(() => invoiceService.markPaid(i._id, note), 'Payment recorded', done); }}>
            <Input label="How was it paid? (for example, bank transfer reference)" required maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
            <Button type="submit" busy={busy}>Mark as paid</Button>
          </form>
        </Modal>
      )}
      {modal === 'cancel' && (
        <ConfirmDialog title="Cancel invoice?" message="It can no longer be paid." confirmLabel="Cancel invoice" busy={busy}
          onConfirm={() => run(() => invoiceService.cancel(i._id), 'Invoice cancelled', done)} onClose={() => setModal(null)} />
      )}
    </>
  );
}
