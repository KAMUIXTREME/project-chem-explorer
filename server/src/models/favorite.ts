import mongoose from 'mongoose';
import {
  FORMULA_MAX_LENGTH,
  IUPAC_MAX_LENGTH,
  MESSAGES,
  NOTE_MAX_LENGTH,
  PUBCHEM_IMAGE_PREFIX,
  TITLE_MAX_LENGTH,
} from '../utils/constants.js';

// Un compuesto de PubChem que una persona guardó, con su nota personal.
const favoriteSchema = new mongoose.Schema(
  {
    cid: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: MESSAGES.INVALID_CID,
      },
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: TITLE_MAX_LENGTH,
    },
    formula: {
      type: String,
      trim: true,
      maxlength: FORMULA_MAX_LENGTH,
      default: '',
    },
    molecularWeight: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    iupacName: {
      type: String,
      trim: true,
      maxlength: IUPAC_MAX_LENGTH,
      default: '',
    },
    imageUrl: {
      type: String,
      required: true,
      validate: {
        validator: (value: string) => value.startsWith(PUBCHEM_IMAGE_PREFIX),
        message: MESSAGES.INVALID_IMAGE_URL,
      },
    },
    note: {
      type: String,
      trim: true,
      maxlength: NOTE_MAX_LENGTH,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false },
);

// Cada persona puede guardar un mismo compuesto una sola vez.
favoriteSchema.index({ owner: 1, cid: 1 }, { unique: true });

const Favorite = mongoose.model('Favorite', favoriteSchema);

export default Favorite;
