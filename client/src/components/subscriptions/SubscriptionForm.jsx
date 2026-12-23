import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { subscriptionSchema } from '../../validators/schemas';
import { planService } from '../../services/plan.service';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import CustomerPicker from '../customers/CustomerPicker';

export default function SubscriptionForm({ onSubmit }) {
  const plans = useFetch(() => planService.list({ status: 'active', limit: 100 }));
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: { customerId: '', planId: '', startDate: '', discount: 0, totalCycles: '' },
  });
  const submit = (v) => onSubmit({
    customerId: v.customerId,
    planId: v.planId,
    startDate: v.startDate || undefined,
    discountBps: Math.round(v.discount * 100),
    totalCycles: v.totalCycles || undefined,
  });
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <CustomerPicker error={errors.customerId?.message} {...register('customerId')} />
      <Select label="Plan" placeholder="Choose a plan" error={errors.planId?.message}
        options={(plans.data || []).map((p) => [p._id, `${p.name} – ${money(p.amount, p.currency)} / ${p.interval}`])} {...register('planId')} />
      <Input label="Start date (blank means today)" type="date" {...register('startDate')} />
      <Input label="Discount %" type="number" step="0.01" error={errors.discount?.message} {...register('discount')} />
      <Input label="Number of billing cycles (blank means ongoing)" type="number" error={errors.totalCycles?.message} {...register('totalCycles')} />
      <Button type="submit" busy={isSubmitting}>Create subscription</Button>
    </form>
  );
}
