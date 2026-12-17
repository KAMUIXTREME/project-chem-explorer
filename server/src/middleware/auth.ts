import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { UnauthorizedError } from '../errors/index.js';
import { MESSAGES } from '../utils/constants.js';

const BEARER_PREFIX = 'Bearer ';

// Exige el encabezado "Authorization: Bearer <token>" y deja el _id de la
// persona en req.user. Cualquier problema con el token responde 401.
const auth = (req: Request, _res: Response, next: NextFunction): void => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith(BEARER_PREFIX)) {
    next(new UnauthorizedError(MESSAGES.AUTH_REQUIRED));
    return;
  }

  const token = authorization.slice(BEARER_PREFIX.length).trim();

  try {
    const payload = jwt.verify(token, JWT_SECRET);

    if (typeof payload === 'string' || typeof payload._id !== 'string') {
      next(new UnauthorizedError(MESSAGES.AUTH_REQUIRED));
      return;
    }

    req.user = { _id: payload._id };
    next();
  } catch {
    next(new UnauthorizedError(MESSAGES.AUTH_REQUIRED));
  }
};

export default auth;
