import { useContext } from 'react';
import { Link } from 'react-router-dom';
import CompoundList from '../CompoundList/CompoundList';
import Preloader from '../Preloader/Preloader';
import StatusMessage from '../StatusMessage/StatusMessage';
import CurrentUserContext from '../../contexts/CurrentUserContext';
import FavoritesContext from '../../contexts/FavoritesContext';
import { API_MESSAGES } from '../../utils/apiConstants';

// Página protegida con los compuestos que guardó la persona.
function Favorites() {
  const { currentUser } = useContext(CurrentUserContext);
  const { favorites, status, onReload } = useContext(FavoritesContext);
  const isLoading = status === 'loading' || status === 'idle';

  return (
    <main className="page__main">
      <section className="results" aria-labelledby="favorites-title">
        <div className="results__container page__section">
          <div className="results__header">
            <h1 className="results__title" id="favorites-title">
              Mis compuestos
            </h1>
            {status === 'success' && (
              <p className="results__count">
                {currentUser?.name}, tienes {favorites.length}{' '}
                {favorites.length === 1
                  ? 'compuesto guardado'
                  : 'compuestos guardados'}
              </p>
            )}
          </div>

          {isLoading && <Preloader />}
          {status === 'error' && (
            <div className="favorites__error">
              <StatusMessage
                type="error"
                title={API_MESSAGES.FAVORITES_ERROR}
              />
              <button className="button" type="button" onClick={onReload}>
                Reintentar
              </button>
            </div>
          )}
          {status === 'success' && favorites.length === 0 && (
            <div className="favorites__empty">
              <StatusMessage
                type="empty"
                title="Aún no guardas compuestos"
                text="Busca un compuesto y pulsa «Guardar» en su tarjeta para tenerlo aquí, con tus notas."
              />
              <Link className="button" to="/">
                Buscar compuestos
              </Link>
            </div>
          )}
          {status === 'success' && favorites.length > 0 && (
            <CompoundList compounds={favorites} isSavedList />
          )}
        </div>
      </section>
    </main>
  );
}

export default Favorites;
