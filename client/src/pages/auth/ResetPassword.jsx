import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetSchema } from '../../validators/schemas';
import { useNotify } from '../../hooks/useNotify';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { authService } from '../../services/auth.service';

export default function ResetPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(resetSchema) });
  const notify = useNotify();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const submit = async ({ password }) => {
    try {
      const res = await authService.reset({ token: params.get('token') || '', password });
      notify(res.message);
      navigate('/login');
    } catch (err) { notify(err.message, 'error'); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <h1 className="text-lg font-semibold">Choose a new password</h1>
      <Input label="New password" type="password" error={errors.password?.message} {...register('password')} />
      <Input label="Repeat password" type="password" error={errors.confirm?.message} {...register('confirm')} />
      <Button type="submit" className="w-full" busy={isSubmitting}>Save password</Button>
      <p className="muted text-center"><Link className="link" to="/forgot-password">Request a new link</Link></p>
    </form>
  );
}
