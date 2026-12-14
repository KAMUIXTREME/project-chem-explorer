import type { SearchSuggestion } from '../types/compound';

export const PUBCHEM_API_URL = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';
export const PUBCHEM_COMPOUND_PAGE_URL =
  'https://pubchem.ncbi.nlm.nih.gov/compound';

// PubChem pide no superar 5 peticiones por segundo: dejamos 250 ms entre una
// petición y la siguiente (4 por segundo como máximo).
export const REQUEST_INTERVAL_MS = 250;
export const REQUEST_TIMEOUT_MS = 15000;

export const IMAGE_RETRY_DELAY_MS = 1500;

export const PAGE_SIZE = 12;
export const MAX_RESULTS = 60;
export const CARD_IMAGE_SIZE = 300;
export const DETAIL_IMAGE_SIZE = 500;

export const STORAGE_KEY = 'chem-explorer:last-search';

export const ERROR_MESSAGE =
  'Algo salió mal con la solicitud. Puede ser un problema de conexión o del servidor. Inténtalo de nuevo más tarde.';
export const NOT_FOUND_MESSAGE = 'No se encontró nada';
export const NOT_FOUND_HINT =
  'Revisa la ortografía o prueba con el nombre en inglés (por ejemplo, caffeine en lugar de cafeína).';

export const FORMULA_NOT_FOUND_HINT =
  'Escribe cada elemento con mayúscula inicial y su cantidad detrás, por ejemplo C6H6 o C8H10N4O2.';

export const SEARCH_SUGGESTIONS: SearchSuggestion[] = [
  { query: 'caffeine', mode: 'name', label: 'caffeine' },
  { query: 'aspirin', mode: 'name', label: 'aspirin' },
  { query: 'ethanol', mode: 'name', label: 'ethanol' },
  { query: 'glucose', mode: 'name', label: 'glucose' },
  { query: 'C6H6', mode: 'formula', label: 'C6H6' },
];

export const AUTHOR_NAME = 'Carlos Mauricio Navarrete Magaña';
export const AUTHOR_GITHUB_URL = 'https://github.com/KAMUIXTREME';
export const REPOSITORY_URL =
  'https://github.com/KAMUIXTREME/project-chem-explorer';
export const PUBCHEM_HOME_URL = 'https://pubchem.ncbi.nlm.nih.gov/';
