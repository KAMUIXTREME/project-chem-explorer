import { Router } from 'express';
import {
  createFavorite,
  deleteFavorite,
  getFavorites,
  updateFavoriteNote,
} from '../controllers/favorites.js';

const favoritesRouter = Router();

favoritesRouter.get('/', getFavorites);
favoritesRouter.post('/', createFavorite);
favoritesRouter.patch('/:id', updateFavoriteNote);
favoritesRouter.delete('/:id', deleteFavorite);

export default favoritesRouter;
