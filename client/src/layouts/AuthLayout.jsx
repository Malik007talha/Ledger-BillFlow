import { Link, Outlet } from 'react-router-dom';
import { ThemeToggle } from '../components/navigation/Header';
import { APP_NAME } from '../constants';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <Link to="/" className="mb-5 font-semibold">{APP_NAME}</Link>
      <div className="card w-full max-w-md p-6"><Outlet /></div>
    </div>
  );
}
