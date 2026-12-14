import { Link } from 'react-router-dom';
import Navigation from '../Navigation/Navigation';
import logo from '../../images/logo.svg';

function Header() {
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
        <Navigation />
      </div>
    </header>
  );
}

export default Header;
