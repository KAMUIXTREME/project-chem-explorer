import CompoundCard from '../CompoundCard/CompoundCard';
import type { Compound } from '../../types/compound';

interface CompoundListProps {
  compounds: Compound[];
}

function CompoundList({ compounds }: CompoundListProps) {
  return (
    <ul className="compound-list">
      {compounds.map((compound) => (
        <li className="compound-list__item" key={compound.cid}>
          <CompoundCard compound={compound} />
        </li>
      ))}
    </ul>
  );
}

export default CompoundList;
