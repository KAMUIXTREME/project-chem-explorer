import { splitFormula } from '../../utils/formatters';

interface FormulaProps {
  formula: string;
}

// Muestra la fórmula molecular con los números como subíndices: C₉H₈O₄.
function Formula({ formula }: FormulaProps) {
  if (!formula) {
    return <span className="formula">Sin dato</span>;
  }

  return (
    <span className="formula">
      {splitFormula(formula).map(({ text, isSubscript }, position) =>
        isSubscript ? (
          <sub className="formula__index" key={position}>
            {text}
          </sub>
        ) : (
          <span key={position}>{text}</span>
        ),
      )}
    </span>
  );
}

export default Formula;
