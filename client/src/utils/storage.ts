import type { Compound, SavedSearch } from '../types/compound';
import { STORAGE_KEY } from './constants';

const isCompound = (value: unknown): value is Compound => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const compound = value as Record<string, unknown>;

  return (
    typeof compound.cid === 'number' &&
    typeof compound.title === 'string' &&
    typeof compound.formula === 'string' &&
    typeof compound.molecularWeight === 'string' &&
    typeof compound.iupacName === 'string' &&
    typeof compound.imageUrl === 'string'
  );
};

const isSavedSearch = (value: unknown): value is SavedSearch => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const search = value as Record<string, unknown>;

  return (
    typeof search.query === 'string' &&
    (search.mode === 'name' || search.mode === 'formula') &&
    Array.isArray(search.cids) &&
    search.cids.every((cid) => typeof cid === 'number') &&
    Array.isArray(search.compounds) &&
    search.compounds.every(isCompound)
  );
};

// Devuelve la última búsqueda guardada, o null si no hay ninguna o si lo
// guardado no tiene la forma esperada.
export function loadSearch(): SavedSearch | null {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY);

    if (!rawValue) {
      return null;
    }

    const parsedValue: unknown = JSON.parse(rawValue);
    return isSavedSearch(parsedValue) ? parsedValue : null;
  } catch {
    return null;
  }
}

export function saveSearch(search: SavedSearch): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(search));
  } catch {
    // Si el navegador no deja escribir (modo privado, cuota llena), la
    // aplicación sigue funcionando sin recordar la búsqueda.
  }
}
