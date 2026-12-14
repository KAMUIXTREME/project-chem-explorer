import authorImage from '../../images/author.svg';
import ExternalLink from '../ExternalLink/ExternalLink';
import {
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  REPOSITORY_URL,
} from '../../utils/constants';

const TECHNOLOGIES: string[] = [
  'React 19 y TypeScript',
  'Vite',
  'React Router',
  'API REST de PubChem (NIH) con fetch()',
  'CSS con BEM, Flexbox y Grid',
  'localStorage para recordar la última búsqueda',
];

function About() {
  return (
    <main className="page__main">
      <section className="about page__section" aria-labelledby="about-title">
        <img
          className="about__image"
          src={authorImage}
          alt={'Ilustración con las iniciales de ' + AUTHOR_NAME}
          width="240"
          height="240"
        />
        <div className="about__content">
          <h1 className="about__title" id="about-title">
            Sobre el autor
          </h1>
          <p className="about__text">
            Soy {AUTHOR_NAME}, desarrollador web formado en el bootcamp de
            TripleTen, con estudios de ingeniería química. Me gusta construir
            aplicaciones claras y útiles con React, TypeScript, Node.js y
            Express.
          </p>
          <p className="about__text">
            ChemExplorer une mis dos mundos: la química y la programación. Es
            una herramienta para consultar rápidamente la estructura y las
            propiedades de un compuesto, ya sea para estudiar, preparar una
            práctica de laboratorio o simplemente por curiosidad.
          </p>
          <ExternalLink className="button about__link" href={AUTHOR_GITHUB_URL}>
            Mi GitHub
          </ExternalLink>
        </div>
      </section>
      <section
        className="project page__section"
        aria-labelledby="project-title"
      >
        <h2 className="project__title" id="project-title">
          Sobre el proyecto
        </h2>
        <p className="project__text">
          Este es mi proyecto final del programa de Desarrollo Web de TripleTen.
          Los datos vienen de PubChem, la base de datos abierta de química de
          los Institutos Nacionales de Salud (NIH) de Estados Unidos.
        </p>
        <ul className="project__list">
          {TECHNOLOGIES.map((technology) => (
            <li className="project__item" key={technology}>
              {technology}
            </li>
          ))}
        </ul>
        <ExternalLink
          className="button button_variant_outline project__link"
          href={REPOSITORY_URL}
        >
          Ver el código en GitHub
        </ExternalLink>
      </section>
    </main>
  );
}

export default About;
