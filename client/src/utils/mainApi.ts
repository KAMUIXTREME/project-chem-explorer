// Rutas protegidas de la API propia. El token se lee de localStorage en el
// momento de cada petición y viaja en el encabezado Authorization.
import type { Compound } from '../types/compound';
import type { Favorite, User } from '../types/api';
import { apiRequest } from './apiClient';
import { getToken } from './token';

export const getCurrentUser = (): Promise<User> =>
  apiRequest<User>('/users/me', { token: getToken() });

export const getFavorites = (): Promise<Favorite[]> =>
  apiRequest<Favorite[]>('/favorites', { token: getToken() });

export const addFavorite = (compound: Compound): Promise<Favorite> => {
  const { cid, title, formula, molecularWeight, iupacName, imageUrl } =
    compound;

  return apiRequest<Favorite>('/favorites', {
    method: 'POST',
    token: getToken(),
    body: { cid, title, formula, molecularWeight, iupacName, imageUrl },
  });
};

export const updateFavoriteNote = (
  id: string,
  note: string,
): Promise<Favorite> =>
  apiRequest<Favorite>('/favorites/' + id, {
    method: 'PATCH',
    token: getToken(),
    body: { note },
  });

export const deleteFavorite = (id: string): Promise<Favorite> =>
  apiRequest<Favorite>('/favorites/' + id, {
    method: 'DELETE',
    token: getToken(),
  });
