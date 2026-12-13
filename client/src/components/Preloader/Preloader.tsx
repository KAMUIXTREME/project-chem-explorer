interface PreloaderProps {
  isCompact?: boolean;
}

// Basado en el preloader de TripleTen, pero dentro del flujo de la página:
// no fija la posición ni oculta la barra de desplazamiento.
function Preloader({ isCompact = false }: PreloaderProps) {
  return (
    <div
      className={isCompact ? 'preloader preloader_compact' : 'preloader'}
      role="status"
    >
      <i className="preloader__circle" aria-hidden="true" />
      <span className="visually-hidden">Cargando…</span>
    </div>
  );
}

export default Preloader;
