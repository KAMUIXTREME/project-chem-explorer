import CompoundList from '../CompoundList/CompoundList';
import Preloader from '../Preloader/Preloader';
import StatusMessage from '../StatusMessage/StatusMessage';
import type { SearchState } from '../../types/compound';
import {
  ERROR_MESSAGE,
  FORMULA_NOT_FOUND_HINT,
  NOT_FOUND_HINT,
  NOT_FOUND_MESSAGE,
} from '../../utils/constants';

interface SearchResultsProps {
  searchState: SearchState;
  isLoadingMore: boolean;
  hasLoadMoreError: boolean;
  onShowMore: () => void;
}

function SearchResults({
  searchState,
  isLoadingMore,
  hasLoadMoreError,
  onShowMore,
}: SearchResultsProps) {
  const { status, query, mode, cids, compounds } = searchState;
  const hasMore = compounds.length < cids.length;

  return (
    <section className="results" aria-labelledby="results-title">
      <div className="results__container page__section">
        <div className="results__header">
          <h2 className="results__title" id="results-title">
            Resultados para «{query}»
          </h2>
          {status === 'success' && (
            <p className="results__count">
              Mostrando {compounds.length} de {cids.length}
            </p>
          )}
        </div>

        {status === 'loading' && <Preloader />}
        {status === 'error' && (
          <StatusMessage type="error" title={ERROR_MESSAGE} />
        )}
        {status === 'empty' && (
          <StatusMessage
            type="empty"
            title={NOT_FOUND_MESSAGE}
            text={mode === 'formula' ? FORMULA_NOT_FOUND_HINT : NOT_FOUND_HINT}
          />
        )}
        {status === 'success' && (
          <>
            <CompoundList compounds={compounds} />
            {hasLoadMoreError && (
              <StatusMessage type="error" title={ERROR_MESSAGE} />
            )}
            {isLoadingMore && <Preloader isCompact />}
            {hasMore && !isLoadingMore && (
              <div className="results__more">
                <button
                  className="button button_variant_outline"
                  type="button"
                  onClick={onShowMore}
                >
                  Mostrar más
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default SearchResults;
