import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema } from '../../validators/schemas';
import { useNotify } from '../../hooks/useNotify';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { useAuth } from '../../hooks/useAuth';
import { CURRENCIES } from '../../constants';

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema), defaultValues: { currency: 'USD' } });
  const notify = useNotify();
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const submit = async (values) => {
    try { await signUp(values); navigate('/app'); } catch (err) { notify(err.message, 'error'); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <h1 className="text-lg font-semibold">Create your business account</h1>
      <Input label="Your name" type="text" error={errors.name?.message} {...register('name')} />
      <Input label="Business name" type="text" error={errors.businessName?.message} {...register('businessName')} />
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
      <Select label="Billing currency" options={CURRENCIES} {...register('currency')} />
      <Button type="submit" className="w-full" busy={isSubmitting}>Create account</Button>
      <p className="muted text-center"><Link className="link" to="/login">I already have an account</Link></p>
    </form>
  );
}
