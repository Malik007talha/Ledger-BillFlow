import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { settingsService } from '../../services/settings.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import { businessSchema, settingsSchema } from '../../validators/schemas';
import { CURRENCIES } from '../../constants';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Details from '../../components/common/Details';

function BusinessForm({ business }) {
  const { run } = useAction();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(businessSchema),
    defaultValues: Object.fromEntries(Object.keys(businessSchema.shape).map((k) => [k, business[k] || ''])),
  });
  return (
    <form className="card grid gap-4 p-5 sm:grid-cols-2" noValidate onSubmit={handleSubmit((v) => run(() => settingsService.saveBusiness(v), 'Business profile saved'))}>
      <h2 className="font-semibold sm:col-span-2">Business profile</h2>
      {[['name', 'Business name'], ['email', 'Billing email'], ['phone', 'Phone'], ['address', 'Address'], ['taxId', 'Tax ID']].map(([k, l]) => (
        <Input key={k} label={l} error={errors[k]?.message} {...register(k)} />
      ))}
      <Select label="Currency" options={CURRENCIES} {...register('currency')} />
      <div className="sm:col-span-2"><Button type="submit" busy={isSubmitting}>Save profile</Button></div>
    </form>
  );
}

const toDays = (s) => s.split(',').map((x) => x.trim()).filter(Boolean).map(Number);

function RulesForm({ settings }) {
  const { run } = useAction();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: { ...settings, taxRate: settings.taxRateBps / 100, retryDays: settings.retryDays.join(', '), reminderDays: settings.reminderDays.join(', ') },
  });
  const submit = ({ taxRate, retryDays, reminderDays, ...v }) => run(() => settingsService.save({
    ...v, taxRateBps: Math.round(taxRate * 100), retryDays: toDays(retryDays), reminderDays: toDays(reminderDays),
  }), 'Billing rules saved');
  const fields = [
    ['taxRate', 'Tax rate %', 'number'], ['invoicePrefix', 'Invoice prefix'], ['invoiceDueDays', 'Days until invoice is due', 'number'],
    ['retryDays', 'Retry card after (days)'], ['reminderDays', 'Send reminders after (days)'], ['finalActionAfterDays', 'Apply final action after (days)', 'number'],
  ];
  return (
    <form className="card grid gap-4 p-5 sm:grid-cols-2" noValidate onSubmit={handleSubmit(submit)}>
      <h2 className="font-semibold sm:col-span-2">Billing, dunning and notifications</h2>
      {fields.map(([k, l, t]) => <Input key={k} label={l} type={t || 'text'} step="any" error={errors[k]?.message} {...register(k)} />)}
      <Select label="Final action when still unpaid" options={[['suspend', 'Suspend subscription'], ['cancel', 'Cancel subscription'], ['none', 'Do nothing']]} {...register('finalAction')} />
      <Select label="Customer self-cancellation" options={[['period_end', 'At end of paid period'], ['immediate', 'Immediately'], ['disabled', 'Not allowed']]} {...register('customerCancellation')} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('emailInvoices')} /> Email invoices automatically</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('autoCharge')} /> Charge saved cards automatically</label>
      <div className="sm:col-span-2"><Button type="submit" busy={isSubmitting}>Save rules</Button></div>
    </form>
  );
}

export default function BusinessSettings() {
  const business = useFetch(() => settingsService.business());
  const settings = useFetch(() => settingsService.get());
  if (!business.data || !settings.data) return <Loader error={business.error || settings.error} />;
  const { integrations } = settings.data;
  const state = (ok) => (ok ? 'Configured' : 'Not configured');
  return (
    <>
      <PageHeader title="Business settings" />
      <div className="space-y-4">
        <BusinessForm business={business.data} />
        <RulesForm settings={settings.data.settings} />
        <Details items={[['Stripe', state(integrations.stripe)], ['Email (SMTP)', state(integrations.email)], ['Local gateway', integrations.local ? 'Configured' : 'Not operational']]} />
      </div>
    </>
  );
}
