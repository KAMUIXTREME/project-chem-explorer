// Separa una fórmula molecular en texto y subíndices: "C9H8O4" →
// [C, 9, H, 8, O, 4], marcando qué partes son números.
export interface FormulaPart {
  text: string;
  isSubscript: boolean;
}

export function splitFormula(formula: string): FormulaPart[] {
  const parts = formula.match(/\d+|\D+/g) ?? [];

  return parts.map((text) => ({ text, isSubscript: /^\d+$/.test(text) }));
}

export function formatMolecularWeight(weight: string): string {
  return weight ? weight + ' g/mol' : 'Sin dato';
}
