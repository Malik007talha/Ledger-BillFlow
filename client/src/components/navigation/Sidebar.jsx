
import { NavLink } from 'react-router-dom';
import { APP_NAME } from '../../constants';
import BrandLogo from '../common/BrandLogo';

export default function Sidebar({ links, onNavigate }) {
  return (
    <nav
      aria-label="Main"
      className="app-sidebar flex h-full w-60 flex-col overflow-y-auto border-r p-3">
    <div className="mb-5 px-2 py-2">
      <BrandLogo size={38} showName />
    </div>

      {links.map(([to, label, Icon]) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/app' || to === '/portal'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `nav-item mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
              isActive
                ? 'nav-item-active font-medium'
                : ''
            }`
          }
        >
          <Icon size={17} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
