// Forma de las respuestas JSON de PubChem PUG REST que usa la aplicación.
// Documentación: https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest

export interface PubChemIdentifierListResponse {
  IdentifierList: {
    CID: number[];
  };
}

export interface PubChemCompoundProperties {
  CID: number;
  Title?: string;
  MolecularFormula?: string;
  MolecularWeight?: string;
  IUPACName?: string;
  XLogP?: number;
  ExactMass?: string;
  Charge?: number;
  HBondDonorCount?: number;
  HBondAcceptorCount?: number;
  TPSA?: number;
}

export interface PubChemPropertyTableResponse {
  PropertyTable: {
    Properties: PubChemCompoundProperties[];
  };
}

export interface PubChemDescriptionInformation {
  CID: number;
  Title?: string;
  Description?: string;
  DescriptionSourceName?: string;
  DescriptionURL?: string;
}

export interface PubChemDescriptionResponse {
  InformationList: {
    Information: PubChemDescriptionInformation[];
  };
}
