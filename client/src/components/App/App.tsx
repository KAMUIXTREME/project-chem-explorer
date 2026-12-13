import { useRef, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import Main from '../Main/Main';
import About from '../About/About';
import CompoundPage from '../CompoundPage/CompoundPage';
import NotFound from '../NotFound/NotFound';
import { getCompounds, searchCompoundIds } from '../../utils/pubChemApi';
import { loadSearch, saveSearch } from '../../utils/storage';
import { PAGE_SIZE } from '../../utils/constants';
import type { Compound, SearchMode, SearchState } from '../../types/compound';

const EMPTY_SEARCH: SearchState = {
  query: '',
  mode: 'name',
  cids: [],
  compounds: [],
  status: 'idle',
};

// Se ejecuta una sola vez, al montar App y antes del primer renderizado:
// así la última búsqueda guardada aparece de inmediato y nunca se sobrescribe
// con el estado vacío.
function createInitialSearchState(): SearchState {
  const savedSearch = loadSearch();

  if (!savedSearch) {
    return EMPTY_SEARCH;
  }

  return {
    ...savedSearch,
    status: savedSearch.compounds.length > 0 ? 'success' : 'empty',
  };
}

// Quita de la lista los CID de una página que PubChem no devolvió, para que
// el contador y el botón "Mostrar más" no se queden esperando datos que no
// existen.
function removeMissingCids(
  cids: number[],
  loadedCount: number,
  requestedCids: number[],
  receivedCompounds: Compound[],
): number[] {
  const receivedIds = new Set(receivedCompounds.map(({ cid }) => cid));
  const missingIds = new Set(
    requestedCids.filter((cid) => !receivedIds.has(cid)),
  );

  return cids.filter(
    (cid, index) => index < loadedCount || !missingIds.has(cid),
  );
}

function App() {
  const [searchState, setSearchState] = useState<SearchState>(
    createInitialSearchState,
  );
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [hasLoadMoreError, setHasLoadMoreError] = useState<boolean>(false);
  // Identifica la búsqueda más reciente: las respuestas de búsquedas
  // anteriores que lleguen tarde se ignoran.
  const searchIdRef = useRef<number>(0);

  const handleSearch = async (
    query: string,
    mode: SearchMode,
  ): Promise<void> => {
    searchIdRef.current += 1;
    const searchId = searchIdRef.current;

    setHasLoadMoreError(false);
    setIsLoadingMore(false);
    setSearchState({ query, mode, cids: [], compounds: [], status: 'loading' });

    try {
      const foundCids = await searchCompoundIds(query, mode);
      const firstPageCids = foundCids.slice(0, PAGE_SIZE);
      const compounds = await getCompounds(firstPageCids);

      if (searchId !== searchIdRef.current) {
        return;
      }

      const cids = removeMissingCids(foundCids, 0, firstPageCids, compounds);
      const nextSearch = { query, mode, cids, compounds };

      setSearchState({
        ...nextSearch,
        status: compounds.length > 0 ? 'success' : 'empty',
      });
      saveSearch(nextSearch);
    } catch (error) {
      console.error(error);

      if (searchId === searchIdRef.current) {
        setSearchState((state) => ({ ...state, status: 'error' }));
      }
    }
  };

  const handleShowMore = async (): Promise<void> => {
    const { query, mode, cids, compounds } = searchState;
    const searchId = searchIdRef.current;
    const nextCids = cids.slice(compounds.length, compounds.length + PAGE_SIZE);

    setIsLoadingMore(true);
    setHasLoadMoreError(false);

    try {
      const moreCompounds = await getCompounds(nextCids);

      if (searchId !== searchIdRef.current) {
        return;
      }

      const nextSearch = {
        query,
        mode,
        cids: removeMissingCids(
          cids,
          compounds.length,
          nextCids,
          moreCompounds,
        ),
        compounds: [...compounds, ...moreCompounds],
      };

      setSearchState({ ...nextSearch, status: 'success' });
      saveSearch(nextSearch);
    } catch (error) {
      console.error(error);

      if (searchId === searchIdRef.current) {
        setHasLoadMoreError(true);
      }
    } finally {
      if (searchId === searchIdRef.current) {
        setIsLoadingMore(false);
      }
    }
  };

  return (
    <div className="page__content">
      <Header />
      <Routes>
        <Route
          path="/"
          element={
            <Main
              searchState={searchState}
              isLoadingMore={isLoadingMore}
              hasLoadMoreError={hasLoadMoreError}
              onSearch={handleSearch}
              onShowMore={handleShowMore}
            />
          }
        />
        <Route path="/compounds/:cid" element={<CompoundPage />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
