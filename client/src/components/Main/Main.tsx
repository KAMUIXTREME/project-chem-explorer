import SearchForm from '../SearchForm/SearchForm';
import SearchResults from '../SearchResults/SearchResults';
import type { SearchMode, SearchState } from '../../types/compound';

interface MainProps {
  searchState: SearchState;
  isLoadingMore: boolean;
  hasLoadMoreError: boolean;
  onSearch: (query: string, mode: SearchMode) => void;
  onShowMore: () => void;
}

function Main({
  searchState,
  isLoadingMore,
  hasLoadMoreError,
  onSearch,
  onShowMore,
}: MainProps) {
  return (
    <main className="page__main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__container page__section">
          <h1 className="hero__title" id="hero-title">
            Explora compuestos químicos
          </h1>
          <p className="hero__subtitle">
            Busca por nombre o por fórmula molecular y consulta la estructura,
            la fórmula y el peso molecular de millones de compuestos de PubChem.
          </p>
          <SearchForm
            initialQuery={searchState.query}
            initialMode={searchState.mode}
            isLoading={searchState.status === 'loading'}
            onSearch={onSearch}
          />
        </div>
      </section>
      {searchState.status !== 'idle' && (
        <SearchResults
          searchState={searchState}
          isLoadingMore={isLoadingMore}
          hasLoadMoreError={hasLoadMoreError}
          onShowMore={onShowMore}
        />
      )}
    </main>
  );
}

export default Main;
