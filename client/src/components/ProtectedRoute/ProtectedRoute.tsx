import { useContext } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import CurrentUserContext from '../../contexts/CurrentUserContext';
import Preloader from '../Preloader/Preloader';

interface ProtectedRouteProps {
  children: ReactNode;
}

// Quien no inició sesión y abre la ruta con un enlace directo va a /signin;
// después de iniciar sesión vuelve a la página que pidió.
function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoggedIn, isCheckingToken } = useContext(CurrentUserContext);
  const location = useLocation();

  if (isCheckingToken) {
    return (
      <main className="page__main">
        <Preloader />
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <Navigate to="/signin" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}

export default ProtectedRoute;
