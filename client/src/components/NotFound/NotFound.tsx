import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <main className="page__main">
      <section
        className="not-found page__section"
        aria-labelledby="not-found-title"
      >
        <p className="not-found__code">404</p>
        <h1 className="not-found__title" id="not-found-title">
          Esta página no existe
        </h1>
        <p className="not-found__text">
          Puede que el enlace esté mal escrito o que la página se haya movido.
        </p>
        <Link className="button" to="/">
          Volver al inicio
        </Link>
      </section>
    </main>
  );
}

export default NotFound;
