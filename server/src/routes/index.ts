import { Router } from 'express';
import authRouter from './auth.js';
import usersRouter from './users.js';
import favoritesRouter from './favorites.js';
import auth from '../middleware/auth.js';
import { MESSAGES } from '../utils/constants.js';

const router = Router();

// Ruta de estado: siempre responde lo mismo, sin base de datos ni token.
router.get('/health', (_req, res) => {
  res.send({ status: MESSAGES.HEALTH_OK });
});

// Registro e inicio de sesión: abiertas, cada una con su limitador.
router.use(authRouter);

// Todo lo que sigue exige un token válido.
router.use('/users', auth, usersRouter);
router.use('/favorites', auth, favoritesRouter);

export default router;
