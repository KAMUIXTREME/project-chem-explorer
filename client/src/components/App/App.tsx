import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import Header from '../Header/Header';
import Footer from '../Footer/Footer';
import Main from '../Main/Main';
import About from '../About/About';
import CompoundPage from '../CompoundPage/CompoundPage';
import NotFound from '../NotFound/NotFound';
import Login from '../Login/Login';
import Register from '../Register/Register';
import Favorites from '../Favorites/Favorites';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute';
import Notification from '../Notification/Notification';
import CurrentUserContext from '../../contexts/CurrentUserContext';
import FavoritesContext from '../../contexts/FavoritesContext';
import type { FavoritesStatus } from '../../contexts/FavoritesContext';
import { authorize, register } from '../../utils/auth';
import * as mainApi from '../../utils/mainApi';
import { ApiError, getErrorMessage } from '../../utils/apiClient';
import { getToken, removeToken, saveToken } from '../../utils/token';
import { API_MESSAGES } from '../../utils/apiConstants';
import type {
  Favorite,
  NotificationData,
  NotificationType,
  SigninData,
  SignupData,
  User,
} from '../../types/api';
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

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  // Si hay un token guardado, hay que comprobarlo antes de decidir si la
  // persona tiene la sesión abierta.
  const [isCheckingToken, setIsCheckingToken] = useState<boolean>(() =>
    Boolean(getToken()),
  );
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [favoritesStatus, setFavoritesStatus] =
    useState<FavoritesStatus>('idle');
  const [pendingCids, setPendingCids] = useState<number[]>([]);
  const [notification, setNotification] = useState<NotificationData | null>(
    null,
  );
  const navigate = useNavigate();
  const location = useLocation();

  const notify = useCallback((type: NotificationType, text: string) => {
    setNotification({ id: Date.now(), type, text });
  }, []);

  const closeNotification = useCallback(() => setNotification(null), []);

  const loadFavorites = useCallback(async (): Promise<void> => {
    setFavoritesStatus('loading');

    try {
      setFavorites(await mainApi.getFavorites());
      setFavoritesStatus('success');
    } catch (error) {
      console.error(error);
      setFavoritesStatus('error');
    }
  }, []);

  const signOut = useCallback((): void => {
    removeToken();
    setCurrentUser(null);
    setFavorites([]);
    setFavoritesStatus('idle');
  }, []);

  // Al abrir la aplicación con un token guardado, la sesión se recupera con
  // GET /users/me. Si el token ya no sirve, se borra.
  useEffect(() => {
    if (!getToken()) {
      return;
    }

    mainApi
      .getCurrentUser()
      .then((user) => {
        setCurrentUser(user);
        return loadFavorites();
      })
      .catch((error: unknown) => {
        console.error(error);
        removeToken();
      })
      .finally(() => setIsCheckingToken(false));
  }, [loadFavorites]);

  // Si la API responde 401 a mitad de la sesión, el token caducó.
  const handleApiError = useCallback(
    (error: unknown): void => {
      if (error instanceof ApiError && error.status === 401) {
        signOut();
        notify('error', API_MESSAGES.SESSION_EXPIRED);
        navigate('/signin');
        return;
      }

      notify('error', getErrorMessage(error));
    },
    [navigate, notify, signOut],
  );

  const handleRegister = async (data: SignupData): Promise<void> => {
    await register(data);
    navigate('/signin', { state: { email: data.email, registered: true } });
    notify('success', API_MESSAGES.SIGNUP_SUCCESS);
  };

  const handleLogin = async (data: SigninData): Promise<void> => {
    const { token } = await authorize(data);
    saveToken(token);

    try {
      const user = await mainApi.getCurrentUser();
      setCurrentUser(user);
      notify('success', API_MESSAGES.SIGNIN_SUCCESS + user.name + '!');
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from ?? '/', { replace: true });
      void loadFavorites();
    } catch (error) {
      removeToken();
      throw error;
    }
  };

  const handleLogout = (): void => {
    signOut();
    notify('info', API_MESSAGES.SIGNOUT_SUCCESS);
    navigate('/');
  };

  const setPending = (cid: number, isPending: boolean): void => {
    setPendingCids((cids) =>
      isPending ? [...cids, cid] : cids.filter((item) => item !== cid),
    );
  };

  const handleDeleteFavorite = async (favorite: Favorite): Promise<void> => {
    setPending(favorite.cid, true);

    try {
      await mainApi.deleteFavorite(favorite._id);
      setFavorites((items) => items.filter(({ _id }) => _id !== favorite._id));
      notify('info', favorite.title + ' ' + API_MESSAGES.FAVORITE_REMOVED);
    } catch (error) {
      handleApiError(error);
    } finally {
      setPending(favorite.cid, false);
    }
  };

  const handleToggleFavorite = async (compound: Compound): Promise<void> => {
    if (!currentUser) {
      notify('info', API_MESSAGES.SIGNIN_REQUIRED);
      navigate('/signin', { state: { from: location.pathname } });
      return;
    }

    const savedFavorite = favorites.find(({ cid }) => cid === compound.cid);

    if (savedFavorite) {
      await handleDeleteFavorite(savedFavorite);
      return;
    }

    setPending(compound.cid, true);

    try {
      const favorite = await mainApi.addFavorite(compound);
      setFavorites((items) => [favorite, ...items]);
      notify('success', compound.title + ' ' + API_MESSAGES.FAVORITE_SAVED);
    } catch (error) {
      handleApiError(error);
    } finally {
      setPending(compound.cid, false);
    }
  };

  const handleUpdateNote = async (
    favorite: Favorite,
    note: string,
  ): Promise<void> => {
    const updated = await mainApi.updateFavoriteNote(favorite._id, note);
    setFavorites((items) =>
      items.map((item) => (item._id === updated._id ? updated : item)),
    );
    notify('success', API_MESSAGES.NOTE_SAVED);
  };

  const currentUserValue = useMemo(
    () => ({
      currentUser,
      isLoggedIn: currentUser !== null,
      isCheckingToken,
    }),
    [currentUser, isCheckingToken],
  );

  const favoritesValue = {
    favorites,
    status: favoritesStatus,
    pendingCids,
    onToggleFavorite: (compound: Compound) => {
      void handleToggleFavorite(compound);
    },
    onDeleteFavorite: (favorite: Favorite) => {
      void handleDeleteFavorite(favorite);
    },
    onUpdateNote: handleUpdateNote,
    onReload: () => {
      void loadFavorites();
    },
  };

  const isLoggedIn = currentUser !== null;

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
    <CurrentUserContext.Provider value={currentUserValue}>
      <FavoritesContext.Provider value={favoritesValue}>
        <div className="page__content">
          <Header onLogout={handleLogout} />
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
            <Route
              path="/favorites"
              element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              }
            />
            <Route
              path="/signin"
              element={
                isLoggedIn ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLogin={handleLogin} />
                )
              }
            />
            <Route
              path="/signup"
              element={
                isLoggedIn ? (
                  <Navigate to="/" replace />
                ) : (
                  <Register onRegister={handleRegister} />
                )
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
          <Notification
            notification={notification}
            onClose={closeNotification}
          />
        </div>
      </FavoritesContext.Provider>
    </CurrentUserContext.Provider>
  );
}

export default App;
