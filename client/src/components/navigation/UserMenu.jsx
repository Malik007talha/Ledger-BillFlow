import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Dropdown from '../common/Dropdown';

export default function UserMenu({ settingsPath }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout().catch(() => {}); navigate('/login'); };
  const item = 'block w-full rounded px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800';
  return (
    <Dropdown label={user.name}>
      <Link className={item} to={settingsPath}>Account settings</Link>
      <button type="button" className={item} onClick={signOut}>Log out</button>
    </Dropdown>
  );
}
