import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import validator from 'validator';
import User from '../models/user.js';
import { JWT_SECRET } from '../config.js';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../errors/index.js';
import {
  JWT_EXPIRES_IN,
  MESSAGES,
  MIN_PASSWORD_LENGTH,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  SALT_ROUNDS,
  STATUS,
} from '../utils/constants.js';

interface UserFields {
  _id: unknown;
  name: string;
  email: string;
}

// Lo único que la API devuelve de una persona: nunca la contraseña ni su hash.
const toUserResponse = ({ _id, name, email }: UserFields) => ({
  _id,
  name,
  email,
});

export const createUser = async (req: Request, res: Response) => {
  const { name, email, password } = req.body ?? {};

  if (!name || !email || !password) {
    throw new BadRequestError(MESSAGES.REQUIRED_SIGNUP_FIELDS);
  }

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw new BadRequestError(MESSAGES.FIELDS_MUST_BE_TEXT);
  }

  const trimmedName = name.trim();

  if (
    trimmedName.length < NAME_MIN_LENGTH ||
    trimmedName.length > NAME_MAX_LENGTH
  ) {
    throw new BadRequestError(MESSAGES.NAME_LENGTH);
  }

  if (!validator.isEmail(email.trim())) {
    throw new BadRequestError(MESSAGES.INVALID_EMAIL);
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new BadRequestError(MESSAGES.PASSWORD_TOO_SHORT);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await User.create({
      name: trimmedName,
      email,
      password: hashedPassword,
    });

    res.status(STATUS.CREATED).send(toUserResponse(user));
  } catch (err: unknown) {
    if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
      throw new ConflictError(MESSAGES.EMAIL_TAKEN);
    }

    throw err;
  }
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    throw new BadRequestError(MESSAGES.REQUIRED_AUTH_FIELDS);
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new BadRequestError(MESSAGES.FIELDS_MUST_BE_TEXT);
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+password',
  );
  const isPasswordCorrect = user
    ? await bcrypt.compare(password, user.password)
    : false;

  // Mismo mensaje para un correo desconocido y una contraseña incorrecta.
  if (!user || !isPasswordCorrect) {
    throw new UnauthorizedError(MESSAGES.WRONG_CREDENTIALS);
  }

  // El payload lleva solo el _id; el token caduca a los 7 días.
  const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

  res.send({ token });
};

export const getCurrentUser = async (req: Request, res: Response) => {
  const user = await User.findById(req.user?._id);

  if (!user) {
    throw new NotFoundError(MESSAGES.USER_NOT_FOUND);
  }

  res.send(toUserResponse(user));
};
