import { toSubscriptFormula } from '../../utils/formatters';

interface FormulaProps {
  formula: string;
}

// Muestra la fórmula molecular con los números como subíndices: C₉H₈O₄.
// aria-label conserva la fórmula original para los lectores de pantalla.
function Formula({ formula }: FormulaProps) {
  if (!formula) {
    return <span className="formula">Sin dato</span>;
  }

  return (
    <span className="formula" aria-label={formula}>
      {toSubscriptFormula(formula)}
    </span>
  );
}

export default Formula;
