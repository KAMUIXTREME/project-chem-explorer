# ChemExplorer

Explorador de compuestos químicos **full stack**. Busca cualquier compuesto por **nombre** o por **fórmula molecular** con datos reales de [PubChem](https://pubchem.ncbi.nlm.nih.gov/) (NIH), crea tu cuenta y guarda tus compuestos favoritos con **notas personales** en tu página **Mis compuestos**.

Proyecto final del programa de Desarrollo Web de TripleTen (Etapa 1: front end · Etapa 2: aplicación full stack).

## Enlaces

| Parte | Dirección |
| --- | --- |
| Front end (Vercel) | **https://chem-explorer-three.vercel.app** |
| API propia (Vercel) | **https://chem-explorer-api.vercel.app** · estado: [`/health`](https://chem-explorer-api.vercel.app/health) |
| Base de datos | MongoDB Atlas (clúster M0 gratuito, base `chemexplorer`) |
| Tablero del proyecto | [GitHub Projects · ChemExplorer](https://github.com/users/KAMUIXTREME/projects/1) |

## Funcionalidad

**Parte pública (Etapa 1)**

- Búsqueda por nombre (en inglés, por ejemplo `caffeine`) o por fórmula molecular (`C6H12O6`), con sugerencias de un clic.
- Tarjetas reutilizables con la estructura 2D, el nombre IUPAC, la fórmula con subíndices, el peso molecular y el CID; «Mostrar más» de 12 en 12.
- Página de detalle `/compounds/:cid` con descripción y propiedades; página «Sobre el autor» y página 404.
- Preloader, «No se encontró nada» (también para fórmulas mal escritas o CID inexistentes) y mensaje de error de conexión.
- Última búsqueda guardada en `localStorage`. Diseño adaptable desde 320 px.

**Cuentas y datos propios (Etapa 2)**

- Registro (`/signup`) e inicio de sesión (`/signin`) en páginas propias; los errores del servidor se muestran encima del botón.
- El JWT se guarda en `localStorage` y viaja en `Authorization: Bearer`; al abrir la app la sesión se recupera con `GET /users/me` y un token que ya no sirve se borra.
- Encabezado según la sesión: sin sesión, botón «Iniciar sesión»; con sesión, enlace «Mis compuestos», el nombre y «Cerrar sesión».
- Botón «Guardar» en cada tarjeta y en la página de detalle (estado guardado visible).
- Página protegida **Mis compuestos** (`/favorites`): lista propia, notas personales editables y botón «Quitar»; la lista cambia sin recargar. Quien la abre sin sesión va a `/signin`.
- Avisos tras cada acción (guardar, quitar, nota, iniciar y cerrar sesión).

## Tecnologías

- **Front end:** React 19, TypeScript, Vite, React Router, Context API, CSS con BEM.
- **Back end:** Node.js, Express 5, TypeScript, Mongoose, bcrypt, jsonwebtoken, validator, express-rate-limit, cors, dotenv.
- **Pruebas y calidad:** node:test + supertest + mongodb-memory-server, ESLint (flat config) y Prettier.
- **Despliegue:** Vercel (plan Hobby) para el front end y la API; MongoDB Atlas (M0 gratuito).

## API propia

Todas las respuestas son JSON. Ninguna devuelve la contraseña ni su hash.

| Método y ruta | Protegida | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET /health` | No | Estado del servidor (`{ "status": "ok" }`) | 200 |
| `POST /signup` | No | Crea la cuenta `{ name, email, password }` | 201, 400, 409, 429 |
| `POST /signin` | No | Devuelve `{ token }` (JWT de 7 días) | 200, 400, 401, 429 |
| `GET /users/me` | Sí | Perfil de quien tiene la sesión | 200, 401, 404 |
| `GET /favorites` | Sí | Compuestos guardados por esa persona | 200, 401 |
| `POST /favorites` | Sí | Guarda un compuesto `{ cid, title, formula, molecularWeight, iupacName, imageUrl }` | 201, 400, 401, 409 |
| `PATCH /favorites/:id` | Sí | Cambia la nota `{ note }` | 200, 400, 401, 403, 404 |
| `DELETE /favorites/:id` | Sí | Quita un compuesto propio | 200, 400, 401, 403, 404 |
| Cualquier otra | — | `{ "message": "Recurso solicitado no encontrado" }` | 404 |

Errores del servidor: `500` con un mensaje genérico, sin traza ni error original de la base.

## Estructura

```
project-chem-explorer/
├── package.json            # npm install / npm run dev levantan las dos partes
├── scripts/setup-env.mjs   # crea client/.env y server/.env desde .env.example
├── client/                 # React + Vite + TypeScript
│   └── src/
│       ├── components/     # App, Header, SearchForm, CompoundCard, Login, Register, Favorites, ProtectedRoute...
│       ├── contexts/       # CurrentUserContext y FavoritesContext
│       ├── utils/          # pubChemApi.ts, mainApi.ts, auth.ts, apiClient.ts, token.ts, constantes
│       ├── types/          # tipos de PubChem, de la app y de la API propia
│       └── blocks/         # estilos BEM
└── server/                 # Express + Mongoose + TypeScript
    ├── src/
    │   ├── app.ts          # arranque corto: middlewares, rutas, 404 y errores
    │   ├── config.ts       # variables de entorno
    │   ├── routes/         # index.ts, auth.ts, users.ts, favorites.ts
    │   ├── controllers/    # users.ts, favorites.ts
    │   ├── models/         # user.ts, favorite.ts
    │   ├── middleware/     # auth.ts, limiters.ts, error-handler.ts
    │   ├── errors/         # clases de error con su código de estado
    │   └── utils/          # constants.ts (mensajes y constantes), database.ts
    └── tests/api.test.ts   # pruebas de todas las rutas y códigos de estado
```

## Cómo ejecutarlo en local

Requisitos: Node.js 20 o superior y MongoDB en local (`mongodb://127.0.0.1:27017`) o una cadena de MongoDB Atlas.

```bash
git clone https://github.com/KAMUIXTREME/project-chem-explorer.git
cd project-chem-explorer
npm install      # instala client/ y server/ y crea los .env a partir de .env.example
npm run dev      # API en http://localhost:3001 y front end en http://localhost:3000
```

Cada parte también funciona por separado:

```bash
cd server
npm install
npm run dev      # recarga automática con tsx watch
npm run build    # compila a dist/ con tsc
npm start        # ejecuta la versión compilada
npm run lint
npm test         # 13 pruebas con una base MongoDB en memoria

cd ../client
npm install
npm run dev
npm run build
npm run lint
```

### Variables de entorno

`server/.env` (ver `server/.env.example`):

| Variable | Para qué sirve |
| --- | --- |
| `MONGODB_URI` | Dirección de MongoDB |
| `PORT` | Puerto de la API (3001 por defecto) |
| `JWT_SECRET` | Clave para firmar los JWT (en producción, una distinta y larga) |
| `CLIENT_ORIGIN` | Origen u orígenes permitidos por CORS, separados por comas |

`client/.env` (ver `client/.env.example`):

| Variable | Para qué sirve |
| --- | --- |
| `VITE_API_URL` | Dirección de la API propia |

Los archivos `.env` no se suben al repositorio.

## Despliegue

- **API:** proyecto de Vercel `chem-explorer-api` con el directorio `server`; variables `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (el dominio real del front end) y `NODE_ENV=production` configuradas en Vercel. `trust proxy` activado para que el limitador vea la IP real y `maxPoolSize` limitado para el entorno serverless.
- **Front end:** proyecto de Vercel `chem-explorer` con el directorio `client` y `VITE_API_URL` apuntando a la API.
- **Base de datos:** MongoDB Atlas, clúster M0 gratuito con usuario y contraseña.

## Capturas

| Inicio con sesión | Mis compuestos |
| --- | --- |
| ![Inicio con sesión](docs/screenshots/inicio-con-sesion-1280.png) | ![Mis compuestos](docs/screenshots/mis-compuestos-1280.png) |

| Registro | Móvil (320 px) |
| --- | --- |
| ![Registro](docs/screenshots/registro-1280.png) | ![Mis compuestos en móvil](docs/screenshots/mis-compuestos-320.png) |

| Inicio y resultados | Detalle del compuesto |
| --- | --- |
| ![Inicio con resultados](docs/screenshots/inicio-resultados-1280.png) | ![Detalle de la cafeína](docs/screenshots/detalle-1280.png) |

## Plan de trabajo

Las tareas del proyecto están en el tablero de GitHub Projects [ChemExplorer](https://github.com/users/KAMUIXTREME/projects/1).

## Autor

Carlos Mauricio Navarrete Magaña: [GitHub](https://github.com/KAMUIXTREME)
