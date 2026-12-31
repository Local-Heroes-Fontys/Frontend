import { FUND_APPLICANT_LABELS } from '../../../shared/lib/labels';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { useRecordStatistic } from '../../statistics/useRecordStatistic';
import type { Fund } from '../api';

/**
 * The funds with their application links ("how to apply"), as cards. A click on a link is counted
 * for the admin statistics (F4); it opens the fund's own website.
 */
export function FundList({ funds }: { funds: Fund[] }) {
  const record = useRecordStatistic();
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
            <a
              href={fund.applicationLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => record({ type: 'FUND_LINK_CLICK', fundId: fund.id })}
            >
              Aanvragen bij {fund.name}
              <span className="sr-only"> (opent een andere website)</span>
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
