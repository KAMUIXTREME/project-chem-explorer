import { NavLink, useLocation } from 'react-router-dom';

interface NavigationItem {
  path: string;
  label: string;
  isPrivate?: boolean;
}

const NAVIGATION_ITEMS: NavigationItem[] = [
  { path: '/', label: 'Inicio' },
  { path: '/favorites', label: 'Mis compuestos', isPrivate: true },
  { path: '/about', label: 'Sobre el autor' },
];

interface NavigationProps {
  isLoggedIn: boolean;
}

function Navigation({ isLoggedIn }: NavigationProps) {
  const { pathname } = useLocation();
  // La página de detalle de un compuesto forma parte de «Inicio».
  const isCompoundPage = pathname.startsWith('/compounds/');

  const getLinkClassName =
    (path: string) =>
    ({ isActive }: { isActive: boolean }): string =>
      isActive || (path === '/' && isCompoundPage)
        ? 'navigation__link navigation__link_active'
        : 'navigation__link';

  return (
    <nav className="navigation" aria-label="Navegación principal">
      <ul className="navigation__list">
        {NAVIGATION_ITEMS.filter(
          ({ isPrivate }) => !isPrivate || isLoggedIn,
        ).map(({ path, label }) => (
          <li className="navigation__item" key={path}>
            <NavLink className={getLinkClassName(path)} to={path} end>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;
