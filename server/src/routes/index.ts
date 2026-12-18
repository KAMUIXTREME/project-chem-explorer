import { Router } from 'express';
import authRouter from './auth.js';
import usersRouter from './users.js';
import favoritesRouter from './favorites.js';
import auth from '../middleware/auth.js';
import connectDatabase from '../utils/database.js';
import { MESSAGES } from '../utils/constants.js';

const router = Router();

// Ruta de estado: siempre responde lo mismo, sin base de datos ni token.
router.get('/health', (_req, res) => {
  res.send({ status: MESSAGES.HEALTH_OK });
});

// Garantiza conexión activa con MongoDB antes de cualquier ruta con base de
// datos (evita que una instancia serverless en Vercel quede desconectada tras
// un fallo transitorio de red o una solicitud OPTIONS en arranque en frío).
router.use(async (_req, _res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

// Registro e inicio de sesión: abiertas, cada una con su limitador.
router.use(authRouter);

// Todo lo que sigue exige un token válido.
router.use('/users', auth, usersRouter);
router.use('/favorites', auth, favoritesRouter);

export default router;
