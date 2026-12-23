import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { invoiceSchema } from '../../validators/schemas';
import { settingsService } from '../../services/settings.service';
import { useFetch } from '../../hooks/useFetch';
import { toMinor } from '../../utils/format';
import Button from '../common/Button';
import Input from '../common/Input';
import Loader from '../common/Loader';
import CustomerPicker from '../customers/CustomerPicker';

export default function InvoiceForm({ onSubmit }) {
  const business = useFetch(() => settingsService.business());
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: { customerId: '', discount: 0, description: '', quantity: 1, price: '' },
  });
  if (!business.data) return <Loader error={business.error} />;
  const { currency } = business.data;
  const submit = (v) => onSubmit({
    customerId: v.customerId,
    discountBps: Math.round(v.discount * 100),
    lineItems: [{ description: v.description, quantity: v.quantity, unitAmount: toMinor(v.price, currency) }],
  });
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <CustomerPicker error={errors.customerId?.message} {...register('customerId')} />
      <Input label="Description" error={errors.description?.message} {...register('description')} />
      <Input label="Quantity" type="number" error={errors.quantity?.message} {...register('quantity')} />
      <Input label={`Unit price (${currency})`} type="number" step="any" error={errors.price?.message} {...register('price')} />
      <Input label="Discount %" type="number" step="0.01" error={errors.discount?.message} {...register('discount')} />
      <Button type="submit" busy={isSubmitting}>Create draft</Button>
    </form>
  );
}
