import { NavLink } from 'react-router-dom';
import { LayoutGrid, Star, Clock } from 'lucide-react';

const links = [
  { to: '/', label: 'Compose', icon: LayoutGrid },
  { to: '/presets', label: 'Presets', icon: Star },
  { to: '/schedule', label: 'Schedule', icon: Clock },
];

export function Nav() {
  return (
    <nav className="flex gap-2 border-b border-neutral-800 px-6 py-4">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
            }`
          }
        >
          <Icon size={16} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
