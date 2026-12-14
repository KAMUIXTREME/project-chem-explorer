import { createContext } from 'react';
import type { User } from '../types/api';

export interface CurrentUserContextValue {
  currentUser: User | null;
  isLoggedIn: boolean;
  isCheckingToken: boolean;
}

// Estado global con los datos de la persona que inició sesión.
const CurrentUserContext = createContext<CurrentUserContextValue>({
  currentUser: null,
  isLoggedIn: false,
  isCheckingToken: false,
});

export default CurrentUserContext;
