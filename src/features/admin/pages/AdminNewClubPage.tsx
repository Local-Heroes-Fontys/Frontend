import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { paths } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { Actions } from '../../../shared/ui/Actions';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { WithAside } from '../../../shared/ui/WithAside';
import { EMPTY_CLUB_FORM, toClubInput } from '../../club/clubForm';
import { ClubFields } from '../../club/components/ClubFields';
import { adminApi, EMPTY_REPRESENTATIVE } from '../api';
import { RepresentativeFields } from '../components/RepresentativeFields';
import { TemporaryPasswordInfo } from '../components/TemporaryPasswordInfo';

/**
 * Only administrators create club accounts: the club (approved at once) and its first
 * representative, who logs in with the temporary password and must change it.
 */
export function AdminNewClubPage() {
  const navigate = useNavigate();
  const [club, setClub] = useState(EMPTY_CLUB_FORM);
  const [representative, setRepresentative] = useState(EMPTY_REPRESENTATIVE);
  const { submit, submitting, error } = useSubmit(adminApi.createClub);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const created = await submit(toClubInput(club), representative);
    if (created) navigate(paths.adminClub(created.club.id));
  }

  return (
    <section>
      <h1>Nieuwe club</h1>
      <p>
        De club is meteen goedgekeurd. Haar activiteiten beoordeel je wel, voordat ouders ze zien.
      </p>
      <WithAside aside={<TemporaryPasswordInfo />}>
        <form onSubmit={handleSubmit}>
          <ClubFields values={club} onChange={setClub} error={error} errorPrefix="club." />
          <RepresentativeFields
            values={representative}
            onChange={setRepresentative}
            error={error}
            errorPrefix="representative."
          />
          <ErrorMessage error={error} />
          <button type="submit" disabled={submitting}>
            Club aanmaken
          </button>
        </form>
      </WithAside>
      <Actions>
        <Link to={paths.adminClubs}>Terug naar de clubs</Link>
      </Actions>
    </section>
  );
}
