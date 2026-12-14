// Tipos propios de la aplicación, independientes del formato de PubChem.

export type SearchMode = 'name' | 'formula';

export type RequestStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error';

export interface Compound {
  cid: number;
  title: string;
  formula: string;
  molecularWeight: string;
  iupacName: string;
  imageUrl: string;
}

export interface CompoundDetails extends Compound {
  largeImageUrl: string;
  xLogP: number | null;
  exactMass: string;
  charge: number | null;
  hBondDonorCount: number | null;
  hBondAcceptorCount: number | null;
  tpsa: number | null;
  description: string;
  descriptionSource: string;
  descriptionUrl: string;
}

// Lo que se guarda en localStorage para recuperar la última búsqueda.
export interface SavedSearch {
  query: string;
  mode: SearchMode;
  cids: number[];
  compounds: Compound[];
}

export interface SearchState extends SavedSearch {
  status: RequestStatus;
}

export interface SearchSuggestion {
  query: string;
  mode: SearchMode;
  label: string;
}
