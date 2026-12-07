import { FUND_APPLICANT_LABELS } from '../../../shared/lib/labels';
import type { Fund } from '../api';

/** The funds with their application links ("how to apply"), as cards. */
export function FundList({ funds }: { funds: Fund[] }) {
  if (funds.length === 0) return <p>Er zijn nog geen regelingen.</p>;
  return (
    <ul className="md:grid-cols-2">
      {funds.map((fund) => (
        <li key={fund.id} className="flex-col items-start gap-2">
          <h3 className="m-0!">{fund.name}</h3>
          <p className="m-0! text-base">{fund.description}</p>
          <p className="m-0! text-label font-semibold tracking-wide text-accent-hover uppercase">
            {FUND_APPLICANT_LABELS[fund.applicant]}
          </p>
          <a href={fund.applicationLink} target="_blank" rel="noreferrer">
            Aanvragen bij {fund.name}
            <span className="sr-only"> (opent een andere website)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
