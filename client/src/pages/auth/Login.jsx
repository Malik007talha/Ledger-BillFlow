import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema } from '../../validators/schemas';
import { useNotify } from '../../hooks/useNotify';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) });
  const notify = useNotify();
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async (values) => {
    try {
      const user = await login(values);
      navigate(user.role === 'customer' ? '/portal' : '/app');
    } catch (err) { notify(err.message, 'error'); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <h1 className="text-lg font-semibold">Sign in</h1>
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />
      <Button type="submit" className="w-full" busy={isSubmitting}>Sign in</Button>
      <p className="muted text-center"><Link className="link" to="/forgot-password">Forgot password?</Link> · <Link className="link" to="/register">Create account</Link></p>
    </form>
  );
}
