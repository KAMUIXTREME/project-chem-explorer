import { useContext, useEffect, useState } from 'react';
import SaveButton from '../SaveButton/SaveButton';
import FavoritesContext from '../../contexts/FavoritesContext';
import { Link, useParams } from 'react-router-dom';
import CompoundImage from '../CompoundImage/CompoundImage';
import ExternalLink from '../ExternalLink/ExternalLink';
import Formula from '../Formula/Formula';
import Preloader from '../Preloader/Preloader';
import StatusMessage from '../StatusMessage/StatusMessage';
import { getCompoundDetails } from '../../utils/pubChemApi';
import { formatMolecularWeight } from '../../utils/formatters';
import {
  DETAIL_IMAGE_SIZE,
  ERROR_MESSAGE,
  NOT_FOUND_MESSAGE,
  PUBCHEM_COMPOUND_PAGE_URL,
} from '../../utils/constants';
import type { CompoundDetails } from '../../types/compound';

interface DetailsResult {
  cid: string;
  status: 'success' | 'empty' | 'error';
  details: CompoundDetails | null;
}

interface DetailRow {
  term: string;
  value: string;
}

// Un CID de PubChem es un entero positivo (0 no existe).
const CID_PATTERN = /^[1-9]\d{0,9}$/;

const formatOptionalNumber = (value: number | null, unit = ''): string =>
  value === null ? 'Sin dato' : String(value) + unit;

function CompoundPage() {
  const { cid = '' } = useParams();
  const [result, setResult] = useState<DetailsResult | null>(null);
  const isValidCid = CID_PATTERN.test(cid);
  const { favorites, pendingCids, onToggleFavorite } =
    useContext(FavoritesContext);

  useEffect(() => {
    if (!isValidCid) {
      return;
    }

    let isActive = true;

    getCompoundDetails(Number(cid))
      .then((details) => {
        if (isActive) {
          setResult({ cid, status: details ? 'success' : 'empty', details });
        }
      })
      .catch((error: unknown) => {
        console.error(error);

        if (isActive) {
          setResult({ cid, status: 'error', details: null });
        }
      });

    return () => {
      isActive = false;
    };
  }, [cid, isValidCid]);

  const isLoading = isValidCid && result?.cid !== cid;
  const status = isValidCid ? result?.status : 'empty';
  const details = isLoading ? null : result?.details;

  const rows: DetailRow[] = details
    ? [
        { term: 'Nombre IUPAC', value: details.iupacName || 'Sin dato' },
        {
          term: 'Peso molecular',
          value: formatMolecularWeight(details.molecularWeight),
        },
        {
          term: 'Masa exacta',
          value: details.exactMass ? details.exactMass + ' Da' : 'Sin dato',
        },
        { term: 'Carga', value: formatOptionalNumber(details.charge) },
        { term: 'XLogP', value: formatOptionalNumber(details.xLogP) },
        {
          term: 'Área polar (TPSA)',
          value: formatOptionalNumber(details.tpsa, ' Å²'),
        },
        {
          term: 'Donadores de puente de H',
          value: formatOptionalNumber(details.hBondDonorCount),
        },
        {
          term: 'Aceptores de puente de H',
          value: formatOptionalNumber(details.hBondAcceptorCount),
        },
        { term: 'CID de PubChem', value: String(details.cid) },
      ]
    : [];

  return (
    <main className="page__main">
      <div className="compound page__section">
        <Link className="compound__back" to="/">
          ← Volver a la búsqueda
        </Link>

        {isLoading && <Preloader />}
        {!isLoading && status === 'error' && (
          <StatusMessage type="error" title={ERROR_MESSAGE} />
        )}
        {!isLoading && status === 'empty' && (
          <StatusMessage
            type="empty"
            title={NOT_FOUND_MESSAGE}
            text="No existe ningún compuesto con ese identificador."
          />
        )}
        {!isLoading && details && (
          <article className="compound__article">
            <div className="compound__image-wrapper">
              <CompoundImage
                className="compound__image"
                src={details.largeImageUrl}
                title={details.title}
                size={DETAIL_IMAGE_SIZE}
              />
            </div>
            <div className="compound__info">
              <h1 className="compound__title">{details.title}</h1>
              <p className="compound__formula">
                <Formula formula={details.formula} />
              </p>
              {details.description && (
                <section className="compound__description">
                  <h2 className="compound__subtitle">Descripción</h2>
                  <p className="compound__text">{details.description}</p>
                  {details.descriptionSource && (
                    <p className="compound__source">
                      Fuente: {details.descriptionSource}
                    </p>
                  )}
                </section>
              )}
              <section>
                <h2 className="compound__subtitle">Propiedades</h2>
                <dl className="compound__data">
                  {rows.map(({ term, value }) => (
                    <div className="compound__data-row" key={term}>
                      <dt className="compound__term">{term}</dt>
                      <dd className="compound__value">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <div className="compound__actions">
                <SaveButton
                  isSaved={favorites.some(({ cid: id }) => id === details.cid)}
                  isPending={pendingCids.includes(details.cid)}
                  title={details.title}
                  onClick={() => onToggleFavorite(details)}
                />
                <ExternalLink
                  className="button compound__external-link"
                  href={PUBCHEM_COMPOUND_PAGE_URL + '/' + details.cid}
                >
                  Ver en PubChem
                </ExternalLink>
              </div>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}

export default CompoundPage;
