import { useContext, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import FavoritesContext from '../../contexts/FavoritesContext';
import type { Favorite } from '../../types/api';
import { NOTE_MAX_LENGTH } from '../../utils/apiConstants';
import { getErrorMessage } from '../../utils/apiClient';

interface NoteEditorProps {
  favorite: Favorite;
}

// Nota personal de un compuesto guardado: se lee y se edita en la tarjeta.
function NoteEditor({ favorite }: NoteEditorProps) {
  const { onUpdateNote } = useContext(FavoritesContext);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [note, setNote] = useState<string>(favorite.note);
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    setNote(event.target.value);
    setError('');
  };

  const handleCancel = (): void => {
    setNote(favorite.note);
    setError('');
    setIsEditing(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await onUpdateNote(favorite, note.trim());
      setIsEditing(false);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    } finally {
      setIsSaving(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="note">
        <p
          className={'note__text' + (favorite.note ? '' : ' note__text_empty')}
        >
          {favorite.note || 'Sin nota personal'}
        </p>
        <button
          className="note__edit"
          type="button"
          onClick={() => setIsEditing(true)}
        >
          {favorite.note ? 'Editar nota' : 'Agregar nota'}
        </button>
      </div>
    );
  }

  return (
    <form className="note note_editing" onSubmit={handleSubmit}>
      <label className="note__label">
        <span className="visually-hidden">Nota sobre {favorite.title}</span>
        <textarea
          className="note__input"
          value={note}
          maxLength={NOTE_MAX_LENGTH}
          rows={3}
          placeholder="Por ejemplo: lo usé en la práctica de laboratorio 3"
          onChange={handleChange}
          disabled={isSaving}
        />
      </label>
      {error && (
        <p className="note__error" role="alert">
          {error}
        </p>
      )}
      <div className="note__actions">
        <button className="note__edit" type="submit" disabled={isSaving}>
          {isSaving ? 'Guardando…' : 'Guardar nota'}
        </button>
        <button
          className="note__edit note__edit_secondary"
          type="button"
          onClick={handleCancel}
          disabled={isSaving}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default NoteEditor;
