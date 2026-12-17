import { rateLimit } from 'express-rate-limit';
import { MESSAGES, SIGNIN_LIMIT, SIGNUP_LIMIT } from '../utils/constants.js';

// Al superar el tope, express-rate-limit responde 429 con este mensaje.
export const signinLimiter = rateLimit({
  ...SIGNIN_LIMIT,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: MESSAGES.TOO_MANY_SIGNINS },
});

export const signupLimiter = rateLimit({
  ...SIGNUP_LIMIT,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: MESSAGES.TOO_MANY_SIGNUPS },
});
