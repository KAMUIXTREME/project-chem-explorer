import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Favorite from '../models/favorite.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../errors/index.js';
import { MESSAGES, NOTE_MAX_LENGTH, STATUS } from '../utils/constants.js';

type IdParams = { id: string };

const checkNote = (note: unknown): void => {
  if (note === undefined) {
    return;
  }

  if (typeof note !== 'string') {
    throw new BadRequestError(MESSAGES.NOTE_MUST_BE_TEXT);
  }

  if (note.trim().length > NOTE_MAX_LENGTH) {
    throw new BadRequestError(MESSAGES.NOTE_TOO_LONG);
  }
};

// Primero se comprueba que el id sea válido (400), después que el registro
// exista (404) y por último de quién es (403).
const findOwnFavorite = async (id: string, userId: string | undefined) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new BadRequestError(MESSAGES.INVALID_ID);
  }

  const favorite = await Favorite.findById(id);

  if (!favorite) {
    throw new NotFoundError(MESSAGES.FAVORITE_NOT_FOUND);
  }

  if (favorite.owner.toString() !== userId) {
    throw new ForbiddenError(MESSAGES.FAVORITE_FORBIDDEN);
  }

  return favorite;
};

// Solo los compuestos de quien hace la petición, del más reciente al más antiguo.
export const getFavorites = async (req: Request, res: Response) => {
  const favorites = await Favorite.find({ owner: req.user?._id }).sort({
    createdAt: -1,
  });

  res.send(favorites);
};

export const createFavorite = async (req: Request, res: Response) => {
  const { cid, title, formula, molecularWeight, iupacName, imageUrl, note } =
    req.body ?? {};

  if (cid === undefined || cid === null || !title || !imageUrl) {
    throw new BadRequestError(MESSAGES.REQUIRED_FAVORITE_FIELDS);
  }

  if (!Number.isInteger(cid) || cid < 1) {
    throw new BadRequestError(MESSAGES.INVALID_CID);
  }

  checkNote(note);

  try {
    const favorite = await Favorite.create({
      cid,
      title,
      formula,
      molecularWeight,
      iupacName,
      imageUrl,
      note,
      owner: req.user?._id,
    });

    res.status(STATUS.CREATED).send(favorite);
  } catch (err: unknown) {
    if (err instanceof mongoose.mongo.MongoServerError && err.code === 11000) {
      throw new ConflictError(MESSAGES.FAVORITE_EXISTS);
    }

    throw err;
  }
};

export const updateFavoriteNote = async (
  req: Request<IdParams>,
  res: Response,
) => {
  const { note } = req.body ?? {};

  if (note === undefined) {
    throw new BadRequestError(MESSAGES.NOTE_MUST_BE_TEXT);
  }

  checkNote(note);

  const favorite = await findOwnFavorite(req.params.id, req.user?._id);
  favorite.note = note;
  await favorite.save();

  res.send(favorite);
};

export const deleteFavorite = async (req: Request<IdParams>, res: Response) => {
  const favorite = await findOwnFavorite(req.params.id, req.user?._id);

  await favorite.deleteOne();

  res.send(favorite);
};
