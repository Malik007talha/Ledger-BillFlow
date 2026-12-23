import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { planSchema } from '../../validators/schemas';
import { INTERVALS } from '../../constants';
import { toMajor, toMinor } from '../../utils/format';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import Field from '../common/Field';

export default function PlanForm({ plan, currency, onSubmit }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(planSchema),
    defaultValues: plan
      ? { name: plan.name, description: plan.description, price: toMajor(plan.amount, plan.currency), interval: plan.interval, trialDays: plan.trialDays, status: plan.status }
      : { description: '', interval: 'monthly', trialDays: 0, status: 'active' },
  });
  const submit = ({ price, ...v }) => onSubmit({ ...v, amount: toMinor(price, currency) });

  return (
    <form onSubmit={handleSubmit(submit)} className="card grid max-w-2xl gap-4 p-5 sm:grid-cols-2" noValidate>
      <Input label="Plan name" error={errors.name?.message} {...register('name')} />
      <Input label={`Price (${currency})`} type="number" step="any" error={errors.price?.message} {...register('price')} />
      <Select label="Billing interval" options={INTERVALS} {...register('interval')} />
      <Input label="Trial days" type="number" error={errors.trialDays?.message} {...register('trialDays')} />
      <Select label="Status" options={['active', 'inactive']} {...register('status')} />
      <div className="sm:col-span-2">
        <Field label="Description"><textarea rows={3} className="field" {...register('description')} /></Field>
      </div>
      <p className="muted sm:col-span-2">Price changes apply to new subscriptions only.</p>
      <div><Button type="submit" busy={isSubmitting}>Save plan</Button></div>
    </form>
  );
}
