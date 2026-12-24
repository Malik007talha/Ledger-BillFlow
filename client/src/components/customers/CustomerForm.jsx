import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { customerSchema, customerCreateSchema } from '../../validators/schemas';
import Button from '../common/Button';
import Input from '../common/Input';

const emptyAddress = { line1: '', city: '', state: '', postalCode: '', country: '' };

export default function CustomerForm({ customer, onSubmit }) {
  const isEditing = Boolean(customer);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(isEditing ? customerSchema : customerCreateSchema),
    defaultValues: {
      name: customer?.name || '',
      email: customer?.email || '',
      phone: customer?.phone || '',
      company: customer?.company || '',
      taxId: customer?.taxId || '',
      address: { ...emptyAddress, ...customer?.address },
      password: '',
      confirmPassword: '',
    },
  });

  const fields = [
    ['name', 'Full name'],
    ['email', 'Email'],
    ['phone', 'Phone'],
    ['company', 'Company'],
    ['taxId', 'Tax ID'],
    ['address.line1', 'Street address'],
    ['address.city', 'City'],
    ['address.state', 'State or province'],
    ['address.postalCode', 'Postal code'],
    ['address.country', 'Country'],
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
      {fields.map(([name, label]) => (
        <Input
          key={name}
          label={label}
          error={name.split('.').reduce((obj, key) => obj?.[key], errors)?.message}
          {...register(name)}
        />
      ))}

      {!isEditing && (
        <>
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <p className="text-sm text-gray-500 sm:col-span-2">
            Set an initial password for this customer. Share the login details with them securely.
          </p>
        </>
      )}

      <div className="sm:col-span-2">
        <Button type="submit" busy={isSubmitting}>
          {isEditing ? 'Update customer' : 'Save customer'}
        </Button>
      </div>
    </form>
  );
}
