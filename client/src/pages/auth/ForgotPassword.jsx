import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { forgotSchema } from '../../validators/schemas';
import { useNotify } from '../../hooks/useNotify';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { authService } from '../../services/auth.service';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(forgotSchema) });
  const notify = useNotify();
  const submit = async (values) => {
    try { notify((await authService.forgot(values)).message); } catch (err) { notify(err.message, 'error'); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <h1 className="text-lg font-semibold">Reset your password</h1>
      <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Button type="submit" className="w-full" busy={isSubmitting}>Send reset link</Button>
      <p className="muted text-center"><Link className="link" to="/login">Back to sign in</Link></p>
    </form>
  );
}
