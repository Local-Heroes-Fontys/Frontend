import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { paths } from '../../../app/paths';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { EMPTY_CLUB_FORM, toClubInput } from '../../club/clubForm';
import { ClubFields } from '../../club/components/ClubFields';
import { adminApi, EMPTY_REPRESENTATIVE } from '../api';
import { RepresentativeFields } from '../components/RepresentativeFields';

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
    </section>
  );
}
