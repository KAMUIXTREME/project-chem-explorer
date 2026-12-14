# ChemExplorer

Explorador de compuestos químicos hecho con React y TypeScript. Busca cualquier compuesto por **nombre** o por **fórmula molecular** y consulta su estructura 2D, su fórmula, su peso molecular y otras propiedades con datos reales de [PubChem](https://pubchem.ncbi.nlm.nih.gov/), la base de datos abierta de química de los NIH.

Proyecto final del programa de Desarrollo Web de TripleTen.

## Aplicación desplegada

**https://chem-explorer-three.vercel.app**

## Funcionalidad

- **Búsqueda por nombre** (en inglés, por ejemplo `caffeine` o `aspirin`): primero aparecen las coincidencias exactas y después los compuestos que contienen esa palabra.
- **Búsqueda por fórmula molecular** (por ejemplo `C6H12O6`).
- **Sugerencias** de búsqueda con un clic.
- **Tarjetas** con la estructura 2D, el nombre IUPAC, la fórmula con subíndices, el peso molecular y el CID.
- **Mostrar más**: los resultados llegan de 12 en 12. Cada página se pide a PubChem en una sola petición.
- **Página de detalle** (`/compounds/:cid`) con la descripción, la masa exacta, la carga, el XLogP, el área polar (TPSA), los puentes de hidrógeno y el enlace a PubChem.
- **Estados de la interfaz:** preloader mientras llegan los datos, el mensaje "No se encontró nada" cuando no hay resultados y un mensaje de error cuando la petición falla.
- **Última búsqueda guardada** en `localStorage`: al volver a la página, los resultados siguen ahí.
- **Página "Sobre el autor"** (`/about`) y una página 404 para cualquier otra ruta.
- **Diseño adaptable** desde 320 px hasta pantallas grandes, sin desplazamiento horizontal.

## Tecnologías

- React 19 y TypeScript
- Vite
- React Router (`react-router-dom`)
- `fetch()` contra la API REST PUG de PubChem
- CSS con metodología BEM, Flexbox y Grid, `normalize.css` y la fuente Inter alojada en el proyecto
- ESLint y Prettier
- Vercel para el despliegue

## API third-party: PubChem PUG REST

No necesita clave ni registro, y permite peticiones desde el navegador (CORS). Las peticiones viven en [`client/src/utils/pubChemApi.ts`](client/src/utils/pubChemApi.ts):

| Uso | Endpoint |
| --- | --- |
| Buscar por nombre exacto | `/compound/name/{nombre}/cids/JSON` |
| Buscar por palabra del nombre | `/compound/name/{nombre}/cids/JSON?name_type=word` |
| Buscar por fórmula | `/compound/fastformula/{fórmula}/cids/JSON` |
| Propiedades de varios compuestos a la vez | `/compound/cid/{cid1,cid2,...}/property/.../JSON` |
| Descripción | `/compound/cid/{cid}/description/JSON` |
| Estructura 2D | `/compound/cid/{cid}/PNG` |

PubChem pide no superar 5 peticiones por segundo. Por eso todas las peticiones pasan por una cola que deja al menos 250 ms entre una y otra, y las propiedades se piden en lote. Cuando PubChem no encuentra nada responde `404`; la aplicación lo muestra como "No se encontró nada", no como un error.

## Estructura

```
project-chem-explorer/
├── package.json          # atajos: npm install, npm run dev, build y lint desde la raíz
└── client/               # aplicación React + Vite
    ├── vercel.json       # cualquier ruta devuelve index.html (sin 404 al recargar)
    └── src/
        ├── components/   # un componente por carpeta (App, Header, SearchForm, CompoundCard...)
        ├── blocks/       # estilos BEM, un archivo por bloque
        ├── images/       # logotipo e ilustraciones en SVG
        ├── types/        # tipos de PubChem y de la aplicación
        ├── utils/        # pubChemApi.ts, constants.ts, storage.ts, formatters.ts
        └── vendor/       # normalize.css y fuentes
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior.

```bash
git clone https://github.com/KAMUIXTREME/project-chem-explorer.git
cd project-chem-explorer
npm install        # instala también las dependencias de client/
npm run dev        # http://localhost:3000
```

También puedes trabajar directamente en `client/`:

```bash
cd client
npm install
npm run dev        # servidor de desarrollo
npm run build      # compilación de producción
npm run lint       # ESLint
```

No hace falta ninguna variable de entorno: PubChem no pide clave.

## Capturas

| Inicio y resultados | Detalle del compuesto |
| --- | --- |
| ![Inicio con resultados](docs/screenshots/inicio-resultados-1280.png) | ![Detalle de la cafeína](docs/screenshots/detalle-1280.png) |

| Sobre el autor | Móvil (320 px) |
| --- | --- |
| ![Sobre el autor](docs/screenshots/sobre-el-autor-1280.png) | ![Vista móvil](docs/screenshots/inicio-resultados-320.png) |

## Próximos pasos

En la siguiente etapa se agregará una API propia (Express + MongoDB) con registro, inicio de sesión y una página donde cada persona guarde sus compuestos con notas.

## Plan de trabajo

Las tareas del proyecto están en el tablero de GitHub Projects [ChemExplorer](https://github.com/users/KAMUIXTREME/projects/1).

## Autor

Carlos Mauricio Navarrete Magaña: [GitHub](https://github.com/KAMUIXTREME)
