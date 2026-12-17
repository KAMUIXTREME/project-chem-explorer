import CompoundCard from '../CompoundCard/CompoundCard';
import type { Compound } from '../../types/compound';
import type { Favorite } from '../../types/api';

interface CompoundListProps {
  compounds: Compound[] | Favorite[];
  isSavedList?: boolean;
}

function CompoundList({ compounds, isSavedList = false }: CompoundListProps) {
  return (
    <ul className="compound-list">
      {compounds.map((compound) => (
        <li className="compound-list__item" key={compound.cid}>
          <CompoundCard
            compound={compound}
            favorite={isSavedList ? (compound as Favorite) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}

export default CompoundList;
