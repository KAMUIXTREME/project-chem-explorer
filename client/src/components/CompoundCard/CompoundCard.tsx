import { useContext } from 'react';
import { Link } from 'react-router-dom';
import SaveButton from '../SaveButton/SaveButton';
import NoteEditor from '../NoteEditor/NoteEditor';
import FavoritesContext from '../../contexts/FavoritesContext';
import type { Favorite } from '../../types/api';
import CompoundImage from '../CompoundImage/CompoundImage';
import Formula from '../Formula/Formula';
import type { Compound } from '../../types/compound';
import { formatMolecularWeight } from '../../utils/formatters';

interface CompoundCardProps {
  compound: Compound;
  // Si llega, la tarjeta está en «Mis compuestos»: muestra la nota y el
  // botón para quitarla.
  favorite?: Favorite;
}

function CompoundCard({ compound, favorite }: CompoundCardProps) {
  const { favorites, pendingCids, onToggleFavorite, onDeleteFavorite } =
    useContext(FavoritesContext);
  const isSaved = favorites.some((item) => item.cid === compound.cid);
  const isPending = pendingCids.includes(compound.cid);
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
        {favorite && <NoteEditor favorite={favorite} />}
        <div className="compound-card__actions">
          <Link
            className="button button_variant_outline compound-card__link"
            to={'/compounds/' + cid}
          >
            Ver detalles
          </Link>
          {favorite ? (
            <button
              className="button button_variant_danger compound-card__link"
              type="button"
              disabled={isPending}
              onClick={() => onDeleteFavorite(favorite)}
            >
              {isPending ? 'Quitando…' : 'Quitar'}
            </button>
          ) : (
            <SaveButton
              isSaved={isSaved}
              isPending={isPending}
              title={title}
              onClick={() => onToggleFavorite(compound)}
            />
          )}
        </div>
      </div>
    </article>
  );
}

export default CompoundCard;
