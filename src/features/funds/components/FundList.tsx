import { FUND_APPLICANT_LABELS } from '../../../shared/lib/labels';
import type { Fund } from '../api';

/** The funds with their application links ("how to apply"). */
export function FundList({ funds }: { funds: Fund[] }) {
  if (funds.length === 0) return <p>Er zijn nog geen regelingen.</p>;
  return (
    <ul>
      {funds.map((fund) => (
        <li key={fund.id}>
          <strong>{fund.name}</strong>: {fund.description} ({FUND_APPLICANT_LABELS[fund.applicant]}){' '}
          <a href={fund.applicationLink} target="_blank" rel="noreferrer">
            Aanvragen
          </a>
        </li>
      ))}
    </ul>
  );
}
