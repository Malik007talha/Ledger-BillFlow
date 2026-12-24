
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { customerService } from '../../services/customer.service';
import { settingsService } from '../../services/settings.service';
import { useAction } from '../../hooks/useAction';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import PageHeader from '../common/PageHeader';
import Details from '../common/Details';
import Button from '../common/Button';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import CustomerForm from './CustomerForm';
import SubscriptionTable from '../subscriptions/SubscriptionTable';
import InvoiceTable from '../invoices/InvoiceTable';
import PaymentTable from '../payments/PaymentTable';

export default function CustomerDetails({ profile, reload }) {
  const { customer: c, subscriptions, invoices, payments, outstanding } = profile;
  const navigate = useNavigate();
  const business = useFetch(() => settingsService.business());
  const [modal, setModal] = useState(null);
  const { busy, run } = useAction();

  const done = async () => {
    setModal(null);
    await reload();
  };

  const permanentlyDeleted = () => {
    navigate('/app/customers');
  };

  const a = c.address || {};
  const rows = subscriptions.map((s) => ({ ...s, customerId: c }));

  return (
    <>
      <PageHeader title={c.name} subtitle={c.accountDeleted ? 'Portal account deleted' : c.archived ? 'Archived' : c.company}>
        {!c.accountDeleted && (
          c.archived ? (
            <Button onClick={() => run(() => customerService.restore(c._id), 'Customer restored', done)}>
              Restore
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setModal('edit')}>
                Edit
              </Button>
              <Button variant="secondary" busy={busy} onClick={() => run(() => customerService.invite(c._id), true, done)}>
                Invite to portal
              </Button>
              <Button variant="danger" onClick={() => setModal('archive')}>
                Archive
              </Button>
            </>
          )
        )}

        {!c.accountDeleted && (
          <Button variant="danger" onClick={() => setModal('delete')}>
            Delete Permanently
          </Button>
        )}
      </PageHeader>

      <Details items={[
        ['Email', c.email],
        ['Phone', c.phone],
        ['Tax ID', c.taxId],
        ['Address', [a.line1, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(', ')],
        ['Portal access', c.accountDeleted ? 'Permanently deleted' : c.userId ? 'Invited' : 'Not invited'],
        ['Outstanding balance', business.data && money(outstanding, business.data.currency)],
      ]} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">Subscriptions</h2>
      <SubscriptionTable rows={rows} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">Invoices</h2>
      <InvoiceTable rows={invoices} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">Payments</h2>
      <PaymentTable base="/app/payments" rows={payments} />

      {modal === 'edit' && (
        <Modal title="Edit customer" onClose={() => setModal(null)}>
          <CustomerForm
            customer={c}
            onSubmit={(v) => run(() => customerService.update(c._id, v), 'Customer saved', done)}
          />
        </Modal>
      )}

      {modal === 'archive' && (
        <ConfirmDialog
          title="Archive customer?"
          message="History is kept. Live subscriptions must be cancelled first."
          confirmLabel="Archive"
          busy={busy}
          onConfirm={() => run(() => customerService.archive(c._id), 'Customer archived', done)}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'delete' && (
        <ConfirmDialog
          title="Permanently delete customer portal account?"
          message="This permanently removes the customer's portal login. The customer profile, invoices, payments, subscriptions, and financial history will remain available to your business."
          confirmLabel="Delete Permanently"
          busy={busy}
          onConfirm={() => run(
            () => customerService.permanentlyDelete(c._id),
            'Customer portal account deleted. Financial records retained.',
            permanentlyDeleted
          )}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
