const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';

// Convierte los números de una fórmula molecular en subíndices Unicode:
// "C9H8O4" → "C₉H₈O₄".
export function toSubscriptFormula(formula: string): string {
  return formula.replace(/\d/g, (digit) => SUBSCRIPT_DIGITS[Number(digit)]);
}

export function formatMolecularWeight(weight: string): string {
  return weight ? weight + ' g/mol' : 'Sin dato';
}
