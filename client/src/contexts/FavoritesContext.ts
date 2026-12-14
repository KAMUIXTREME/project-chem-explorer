import { createContext } from 'react';
import type { Compound } from '../types/compound';
import type { Favorite } from '../types/api';

export type FavoritesStatus = 'idle' | 'loading' | 'success' | 'error';

export interface FavoritesContextValue {
  favorites: Favorite[];
  status: FavoritesStatus;
  pendingCids: number[];
  onToggleFavorite: (compound: Compound) => void;
  onDeleteFavorite: (favorite: Favorite) => void;
  onUpdateNote: (favorite: Favorite, note: string) => Promise<void>;
  onReload: () => void;
}

// Compuestos guardados de la persona y las acciones sobre ellos.
const FavoritesContext = createContext<FavoritesContextValue>({
  favorites: [],
  status: 'idle',
  pendingCids: [],
  onToggleFavorite: () => undefined,
  onDeleteFavorite: () => undefined,
  onUpdateNote: () => Promise.resolve(),
  onReload: () => undefined,
});

export default FavoritesContext;
