import { NavLink } from 'react-router-dom';

interface NavigationItem {
  path: string;
  label: string;
}

const NAVIGATION_ITEMS: NavigationItem[] = [
  { path: '/', label: 'Inicio' },
  { path: '/about', label: 'Sobre el autor' },
];

const getLinkClassName = ({ isActive }: { isActive: boolean }): string =>
  isActive ? 'navigation__link navigation__link_active' : 'navigation__link';

function Navigation() {
  return (
    <nav className="navigation" aria-label="Navegación principal">
      <ul className="navigation__list">
        {NAVIGATION_ITEMS.map(({ path, label }) => (
          <li className="navigation__item" key={path}>
            <NavLink className={getLinkClassName} to={path} end>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;
