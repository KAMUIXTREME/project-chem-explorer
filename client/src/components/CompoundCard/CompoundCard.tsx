import { Link } from 'react-router-dom';
import CompoundImage from '../CompoundImage/CompoundImage';
import Formula from '../Formula/Formula';
import type { Compound } from '../../types/compound';
import { formatMolecularWeight } from '../../utils/formatters';

interface CompoundCardProps {
  compound: Compound;
}

function CompoundCard({ compound }: CompoundCardProps) {
  const { cid, title, formula, molecularWeight, iupacName, imageUrl } =
    compound;

  return (
    <article className="compound-card">
      <div className="compound-card__image-wrapper">
        <CompoundImage
          className="compound-card__image"
          src={imageUrl}
          title={title}
          size={300}
        />
      </div>
      <div className="compound-card__body">
        <h3 className="compound-card__title">{title}</h3>
        {iupacName && <p className="compound-card__iupac">{iupacName}</p>}
        <dl className="compound-card__data">
          <div className="compound-card__data-row">
            <dt className="compound-card__term">Fórmula</dt>
            <dd className="compound-card__value">
              <Formula formula={formula} />
            </dd>
          </div>
          <div className="compound-card__data-row">
            <dt className="compound-card__term">Peso molecular</dt>
            <dd className="compound-card__value">
              {formatMolecularWeight(molecularWeight)}
            </dd>
          </div>
          <div className="compound-card__data-row">
            <dt className="compound-card__term">CID</dt>
            <dd className="compound-card__value">{cid}</dd>
          </div>
        </dl>
        <Link
          className="button button_variant_outline compound-card__link"
          to={'/compounds/' + cid}
        >
          Ver detalles
        </Link>
      </div>
    </article>
  );
}

export default CompoundCard;
