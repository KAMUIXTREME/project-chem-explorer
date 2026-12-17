interface SaveButtonProps {
  isSaved: boolean;
  isPending: boolean;
  title: string;
  onClick: () => void;
}

function SaveButton({ isSaved, isPending, title, onClick }: SaveButtonProps) {
  let text = isSaved ? '★ Guardado' : '☆ Guardar';

  if (isPending) {
    text = isSaved ? 'Quitando…' : 'Guardando…';
  }

  return (
    <button
      className={
        'button button_variant_outline save-button' +
        (isSaved ? ' save-button_saved' : '')
      }
      type="button"
      aria-pressed={isSaved}
      aria-label={
        (isSaved ? 'Quitar ' : 'Guardar ') + title + ' de Mis compuestos'
      }
      disabled={isPending}
      onClick={onClick}
    >
      {text}
    </button>
  );
}

export default SaveButton;
