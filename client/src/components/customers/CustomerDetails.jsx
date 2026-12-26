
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

  const archived = () => navigate('/app/customers');

  const a = c.address || {};
  const rows = subscriptions.map((s) => ({ ...s, customerId: c }));

  const toggleAccount = c.accountDisabled
    ? () => run(
        () => customerService.enableAccount(c._id),
        'Customer account enabled successfully',
        done
      )
    : () => run(
        () => customerService.disableAccount(c._id),
        'Customer account disabled successfully',
        done
      );

  return (
    <>
      <PageHeader
        title={c.name}
        subtitle={
          c.archived
            ? 'Archived'
            : c.accountDisabled
              ? 'Account Disabled'
              : c.company || 'Active Customer'
        }
      >
        {!c.archived && (
          <>
            <Button
              variant="secondary"
              onClick={() => setModal('edit')}
            >
              Edit
            </Button>

            <Button
              variant={c.accountDisabled ? 'primary' : 'danger'}
              busy={busy}
              onClick={() => setModal(c.accountDisabled ? 'enable' : 'disable')}
            >
              {c.accountDisabled ? 'Enable Account' : 'Disable Account'}
            </Button>

            <Button
              variant="danger"
              onClick={() => setModal('archive')}
            >
              Archive
            </Button>
          </>
        )}

        {c.archived && (
          <Button
            onClick={() => run(
              () => customerService.restore(c._id),
              'Customer restored',
              done
            )}
          >
            Restore
          </Button>
        )}
      </PageHeader>

      <Details items={[
        ['Email', c.email],
        ['Phone', c.phone],
        ['Tax ID', c.taxId],
        ['Address', [
          a.line1,
          a.city,
          a.state,
          a.postalCode,
          a.country
        ].filter(Boolean).join(', ')],
        [
          'Account Status',
          c.accountDisabled ? 'Disabled' : 'Enabled'
        ],
        [
          'Portal Access',
          c.accountDisabled
            ? 'Blocked'
            : c.userId
              ? 'Available'
              : 'Not linked'
        ],
        [
          'Outstanding Balance',
          business.data && money(outstanding, business.data.currency)
        ],
      ]} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">
        Subscriptions
      </h2>
      <SubscriptionTable rows={rows} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">
        Invoices
      </h2>
      <InvoiceTable rows={invoices} />

      <h2 className="mb-2 mt-6 text-sm font-semibold">
        Payments
      </h2>
      <PaymentTable base="/app/payments" rows={payments} />

      {modal === 'edit' && (
        <Modal
          title="Edit customer"
          onClose={() => setModal(null)}
        >
          <CustomerForm
            customer={c}
            onSubmit={(v) => run(
              () => customerService.update(c._id, v),
              'Customer saved',
              done
            )}
          />
        </Modal>
      )}

      {modal === 'disable' && (
        <ConfirmDialog
          title="Disable customer account?"
          message="The customer will no longer be able to log in to the portal. Their profile, invoices, payments, balances and subscriptions will remain unchanged."
          confirmLabel="Disable Account"
          busy={busy}
          onConfirm={toggleAccount}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'enable' && (
        <ConfirmDialog
          title="Enable customer account?"
          message="The customer will be able to log in to the portal again. All existing financial records and subscriptions will remain unchanged."
          confirmLabel="Enable Account"
          busy={busy}
          onConfirm={toggleAccount}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'archive' && (
        <ConfirmDialog
          title="Archive customer?"
          message="Customer history will be retained. Live subscriptions must be cancelled before archiving."
          confirmLabel="Archive"
          busy={busy}
          onConfirm={() => run(
            () => customerService.archive(c._id),
            'Customer archived',
            archived
          )}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
