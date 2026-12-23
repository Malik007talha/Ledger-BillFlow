import { useForm } from 'react-hook-form';
import { portalService } from '../../services/customer.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import AccountForms from '../../components/common/AccountForms';

function BillingForm({ account, reload }) {
  const { busy, run } = useAction();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: account.name, phone: account.phone || '', company: account.company || '', taxId: account.taxId || '',
      address: { line1: '', city: '', state: '', postalCode: '', country: '', ...account.address },
    },
  });
  return (
    <form className="card grid gap-4 p-5 sm:grid-cols-2" onSubmit={handleSubmit((v) => run(() => portalService.updateAccount(account._id, v), true))}>
      <h2 className="font-semibold sm:col-span-2">Billing details for {account.businessId?.name}</h2>
      <Input label="Name" required {...register('name')} />
      <Input label="Phone" {...register('phone')} />
      <Input label="Company" {...register('company')} />
      <Input label="Tax ID" {...register('taxId')} />
      {[['line1', 'Street address'], ['city', 'City'], ['state', 'State or province'], ['postalCode', 'Postal code'], ['country', 'Country']].map(([k, l]) => (
        <Input key={k} label={l} {...register(`address.${k}`)} />
      ))}
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button type="submit" busy={busy}>Save billing details</Button>
        {account.hasSavedCard && <Button variant="secondary" onClick={() => run(() => portalService.removeCard(account._id), true, reload)}>Remove saved card</Button>}
      </div>
    </form>
  );
}

export default function AccountSettings() {
  const { data, error, reload } = useFetch(() => portalService.account());
  if (!data) return <Loader error={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Account settings" />
      <div className="max-w-2xl space-y-4">
        {data.map((a) => <BillingForm key={a._id} account={a} reload={reload} />)}
        <AccountForms />
      </div>
    </>
  );
}
