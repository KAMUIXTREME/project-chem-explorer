import { useContext } from 'react';
import { Link } from 'react-router-dom';
import Navigation from '../Navigation/Navigation';
import CurrentUserContext from '../../contexts/CurrentUserContext';
import logo from '../../images/logo.svg';

interface HeaderProps {
  onLogout: () => void;
}

// Sin sesión: botón «Iniciar sesión». Con sesión: enlace a «Mis compuestos»
// (en la navegación), el nombre de la persona y «Cerrar sesión».
function Header({ onLogout }: HeaderProps) {
  const { currentUser, isLoggedIn, isCheckingToken } =
    useContext(CurrentUserContext);

  return (
    <header className="header">
      <div className="header__container page__section">
        <Link className="logo" to="/" aria-label="ChemExplorer, ir al inicio">
          <img
            className="logo__image"
            src={logo}
            alt=""
            width="40"
            height="40"
          />
          <span className="logo__text">ChemExplorer</span>
        </Link>
        <div className="header__menu">
          <Navigation isLoggedIn={isLoggedIn} />
          {!isCheckingToken && (
            <div className="header__account">
              {isLoggedIn ? (
                <>
                  <span className="header__user" title={currentUser?.email}>
                    {currentUser?.name}
                  </span>
                  <button
                    className="button button_variant_outline header__button"
                    type="button"
                    onClick={onLogout}
                  >
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <Link className="button header__button" to="/signin">
                  Iniciar sesión
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
