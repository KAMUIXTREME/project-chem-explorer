import type {
  PubChemCompoundProperties,
  PubChemDescriptionResponse,
  PubChemIdentifierListResponse,
  PubChemPropertyTableResponse,
} from '../types/pubchem';
import type { Compound, CompoundDetails, SearchMode } from '../types/compound';
import {
  CARD_IMAGE_SIZE,
  DETAIL_IMAGE_SIZE,
  MAX_RESULTS,
  PUBCHEM_API_URL,
  REQUEST_INTERVAL_MS,
  REQUEST_TIMEOUT_MS,
} from './constants';

// Símbolos de elementos con mayúscula inicial seguidos de su cantidad.
const FORMULA_PATTERN = /^([A-Z][a-z]?\d*)+$/;

const CARD_PROPERTIES = 'Title,MolecularFormula,MolecularWeight,IUPACName';
const DETAIL_PROPERTIES =
  CARD_PROPERTIES +
  ',XLogP,ExactMass,Charge,HBondDonorCount,HBondAcceptorCount,TPSA';

// Todas las peticiones pasan por esta cola: cada una espera su turno para que
// entre dos peticiones haya al menos REQUEST_INTERVAL_MS.
let queue: Promise<void> = Promise.resolve();
let lastRequestTime = 0;

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

function waitForTurn(): Promise<void> {
  const turn = queue.then(async () => {
    const elapsed = Date.now() - lastRequestTime;

    if (elapsed < REQUEST_INTERVAL_MS) {
      await wait(REQUEST_INTERVAL_MS - elapsed);
    }

    lastRequestTime = Date.now();
  });

  queue = turn;
  return turn;
}

// Hace un GET a PubChem. Los estados de emptyStatuses significan "no hay
// resultados" (PubChem responde 404 cuando no encuentra nada) y devuelven
// null; cualquier otro error lanza una excepción.
async function request<T>(
  path: string,
  emptyStatuses: number[] = [404],
): Promise<T | null> {
  await waitForTurn();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(PUBCHEM_API_URL + path, {
      signal: controller.signal,
    });

    if (emptyStatuses.includes(response.status)) {
      return null;
    }

    if (!response.ok) {
      throw new Error('PubChem respondió con el estado ' + response.status);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getStructureImageUrl(cid: number, size: number): string {
  return (
    PUBCHEM_API_URL +
    '/compound/cid/' +
    cid +
    '/PNG?image_size=' +
    size +
    'x' +
    size
  );
}

function toCompound(properties: PubChemCompoundProperties): Compound {
  return {
    cid: properties.CID,
    title: properties.Title ?? 'CID ' + properties.CID,
    formula: properties.MolecularFormula ?? '',
    molecularWeight: properties.MolecularWeight ?? '',
    iupacName: properties.IUPACName ?? '',
    imageUrl: getStructureImageUrl(properties.CID, CARD_IMAGE_SIZE),
  };
}

// Busca compuestos por su nombre o por su fórmula molecular y devuelve sus
// identificadores (CID), sin repetir y como máximo MAX_RESULTS. En la búsqueda
// por nombre, primero van las coincidencias exactas ("caffeine" → cafeína) y
// después los compuestos que contienen esa palabra en alguno de sus nombres.
export async function searchCompoundIds(
  query: string,
  mode: SearchMode,
): Promise<number[]> {
  const trimmedQuery = query.trim();

  // PubChem responde 500 a una fórmula mal escrita (por ejemplo, c6h6): para
  // quien busca, eso es "no se encontró nada", así que ni se envía.
  if (mode === 'formula' && !FORMULA_PATTERN.test(trimmedQuery)) {
    return [];
  }

  const encodedQuery = encodeURIComponent(trimmedQuery);
  // Un 400 aquí significa que el texto no es un nombre o una fórmula válida:
  // para quien busca, es lo mismo que no encontrar nada.
  const emptyStatuses = [400, 404];
  let cids: number[];

  if (mode === 'formula') {
    const data = await request<PubChemIdentifierListResponse>(
      '/compound/fastformula/' +
        encodedQuery +
        '/cids/JSON?MaxRecords=' +
        MAX_RESULTS,
      emptyStatuses,
    );
    cids = data?.IdentifierList.CID ?? [];
  } else {
    const exactData = await request<PubChemIdentifierListResponse>(
      '/compound/name/' + encodedQuery + '/cids/JSON',
      emptyStatuses,
    );
    const wordData = await request<PubChemIdentifierListResponse>(
      '/compound/name/' + encodedQuery + '/cids/JSON?name_type=word',
      emptyStatuses,
    );
    cids = [
      ...(exactData?.IdentifierList.CID ?? []),
      ...(wordData?.IdentifierList.CID ?? []),
    ];
  }

  return [...new Set(cids)].slice(0, MAX_RESULTS);
}

// Pide las propiedades de varios compuestos en una sola petición y las
// devuelve en el mismo orden que los CID recibidos.
export async function getCompounds(cids: number[]): Promise<Compound[]> {
  if (cids.length === 0) {
    return [];
  }

  const data = await request<PubChemPropertyTableResponse>(
    '/compound/cid/' +
      cids.join(',') +
      '/property/' +
      CARD_PROPERTIES +
      '/JSON',
  );
  const byCid = new Map<number, Compound>();

  data?.PropertyTable.Properties.forEach((properties) => {
    byCid.set(properties.CID, toCompound(properties));
  });

  return cids
    .map((cid) => byCid.get(cid))
    .filter((compound): compound is Compound => compound !== undefined);
}

// Datos completos de un compuesto para su página de detalle. Devuelve null si
// el CID no existe.
export async function getCompoundDetails(
  cid: number,
): Promise<CompoundDetails | null> {
  // PubChem responde 400 a un CID imposible y, a un CID que no existe, 200
  // sin fórmula: en los dos casos no hay compuesto que mostrar.
  const data = await request<PubChemPropertyTableResponse>(
    '/compound/cid/' + cid + '/property/' + DETAIL_PROPERTIES + '/JSON',
    [400, 404],
  );
  const properties = data?.PropertyTable.Properties[0];

  if (!properties || !properties.MolecularFormula) {
    return null;
  }

  const descriptionData = await request<PubChemDescriptionResponse>(
    '/compound/cid/' + cid + '/description/JSON',
  );
  const description = descriptionData?.InformationList.Information.find(
    (information) => Boolean(information.Description),
  );

  return {
    ...toCompound(properties),
    largeImageUrl: getStructureImageUrl(cid, DETAIL_IMAGE_SIZE),
    xLogP: properties.XLogP ?? null,
    exactMass: properties.ExactMass ?? '',
    charge: properties.Charge ?? null,
    hBondDonorCount: properties.HBondDonorCount ?? null,
    hBondAcceptorCount: properties.HBondAcceptorCount ?? null,
    tpsa: properties.TPSA ?? null,
    description: description?.Description ?? '',
    descriptionSource: description?.DescriptionSourceName ?? '',
    descriptionUrl: description?.DescriptionURL ?? '',
  };
}
