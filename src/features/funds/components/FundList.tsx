import { FUND_APPLICANT_LABELS } from '../../../shared/lib/labels';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import type { Fund } from '../api';

/** The funds with their application links ("how to apply"), as cards. */
export function FundList({ funds }: { funds: Fund[] }) {
  if (funds.length === 0) return <p>Er zijn nog geen regelingen.</p>;
  return (
    <ul className="md:grid-cols-2">
      {funds.map((fund) => (
        <li key={fund.id}>
          <hgroup>
            <Eyebrow>{FUND_APPLICANT_LABELS[fund.applicant]}</Eyebrow>
            <h3>{fund.name}</h3>
          </hgroup>
          <p>{fund.description}</p>
          <p>
            <a href={fund.applicationLink} target="_blank" rel="noreferrer">
              Aanvragen bij {fund.name}
              <span className="sr-only"> (opent een andere website)</span>
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
