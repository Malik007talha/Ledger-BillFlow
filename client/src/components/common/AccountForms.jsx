import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authService } from '../../services/auth.service';
import { useAuth } from '../../hooks/useAuth';
import { useAction } from '../../hooks/useAction';
import { passwordSchema, profileSchema } from '../../validators/schemas';
import Input from './Input';
import Button from './Button';

export default function AccountForms() {
  const { user, setUser } = useAuth();
  const { run } = useAction();
  const profile = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name } });
  const password = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: '', newPassword: '' } });
  return (
    <div className="space-y-4">
      <form className="card space-y-4 p-5" noValidate onSubmit={profile.handleSubmit((v) => run(() => authService.profile(v), 'Profile saved', (r) => setUser(r.data)))}>
        <h2 className="font-semibold">Profile</h2>
        <p className="muted">{user.email}</p>
        <Input label="Name" error={profile.formState.errors.name?.message} {...profile.register('name')} />
        <Button type="submit" busy={profile.formState.isSubmitting}>Save profile</Button>
      </form>
      <form className="card space-y-4 p-5" noValidate onSubmit={password.handleSubmit((v) => run(() => authService.password(v), 'Password changed', () => password.reset()))}>
        <h2 className="font-semibold">Change password</h2>
        <Input label="Current password" type="password" error={password.formState.errors.currentPassword?.message} {...password.register('currentPassword')} />
        <Input label="New password" type="password" error={password.formState.errors.newPassword?.message} {...password.register('newPassword')} />
        <Button type="submit" busy={password.formState.isSubmitting}>Change password</Button>
      </form>
    </div>
  );
}
