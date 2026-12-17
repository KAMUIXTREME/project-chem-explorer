import mongoose from 'mongoose';
import validator from 'validator';
import {
  MESSAGES,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
} from '../utils/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: NAME_MIN_LENGTH,
      maxlength: NAME_MAX_LENGTH,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value: string) => validator.isEmail(value),
        message: MESSAGES.INVALID_EMAIL,
      },
    },
    // Aquí se guarda el hash de bcrypt, nunca la contraseña tal cual. Con
    // select: false no sale de la base salvo que se pida expresamente.
    password: {
      type: String,
      required: true,
      select: false,
    },
  },
  { versionKey: false },
);

const User = mongoose.model('User', userSchema);

export default User;
