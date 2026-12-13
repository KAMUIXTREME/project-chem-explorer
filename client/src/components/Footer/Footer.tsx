import {
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  PUBCHEM_HOME_URL,
  REPOSITORY_URL,
} from '../../utils/constants';
import ExternalLink from '../ExternalLink/ExternalLink';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container page__section">
        <p className="footer__copyright">
          © {currentYear} {AUTHOR_NAME}. Datos de PubChem (NIH).
        </p>
        <ul className="footer__links">
          <li>
            <ExternalLink className="footer__link" href={PUBCHEM_HOME_URL}>
              PubChem
            </ExternalLink>
          </li>
          <li>
            <ExternalLink className="footer__link" href={REPOSITORY_URL}>
              Código
            </ExternalLink>
          </li>
          <li>
            <ExternalLink className="footer__link" href={AUTHOR_GITHUB_URL}>
              GitHub
            </ExternalLink>
          </li>
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
