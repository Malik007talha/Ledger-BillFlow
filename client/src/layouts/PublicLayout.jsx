import { Link, Outlet } from 'react-router-dom';
import { ThemeToggle } from '../components/navigation/Header';
import { APP_NAME } from '../constants';
import BrandLogo from '../components/common/BrandLogo';

export default function PublicLayout() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 p-4">
        <span className="font-serif text-2xl font-extrabold tracking-tight text-[var(--color-primary)]"><BrandLogo size={42} showName /></span>
        <nav className="flex items-center gap-3 text-sm">
          <ThemeToggle />
          <Link to="/login" className="link">Sign in</Link>
          <Link to="/register" className="btn-primary rounded-md px-3 py-2 font-medium text-white">Get started</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
