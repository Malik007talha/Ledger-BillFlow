
import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import UserMenu from './UserMenu';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="theme-toggle rounded-md p-2"
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}

export default function Header({ onMenu, settingsPath }) {
  return (
    <header className="app-header sticky top-0 z-20 flex h-14 items-center gap-2 border-b px-4">
      <button
        type="button"
        className="theme-toggle p-2 lg:hidden"
        aria-label="Open menu"
        onClick={onMenu}
      >
        <Menu size={19} />
      </button>

      <div className="flex-1" />

      <ThemeToggle />
      <UserMenu settingsPath={settingsPath} />
    </header>
  );
}
