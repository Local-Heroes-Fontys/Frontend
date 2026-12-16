import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { formatDate } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { BlockedBadge } from '../../../shared/ui/StatusBadge';
import type { AdminParent, AdminParentFilters } from '../api';
import { adminApi } from '../api';
import { BlockToggle } from '../components/BlockToggle';

// The same words as BlockedBadge on the cards.
const BLOCKED_OPTIONS = [
  { value: '', label: 'Alle' },
  { value: 'false', label: 'Actief' },
  { value: 'true', label: 'Geblokkeerd' },
];

/** Parent accounts, searchable by email, with blocking (e.g. after misuse). */
export function AdminParentsPage() {
  const [filters, setFilters] = useState<AdminParentFilters>({ page: 1 });
  const parents = useAsync(() => adminApi.listParents(filters), JSON.stringify(filters));
  // Changing a filter starts again at page 1.
  const update = (patch: AdminParentFilters) =>
    setFilters((current) => ({ ...current, ...patch, page: 1 }));

  return (
    <section>
      <h1>Ouders</h1>
      <p>
        Blokkeer een ouder alleen bij misbruik. Een geblokkeerde ouder kan niet meer inloggen en
        clubs zien de interesse van die ouder niet meer. Er wordt niets verwijderd: deblokkeren zet
        alles terug.
      </p>
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend>Zoeken</legend>
        <TextField
          label="E-mail bevat"
          type="search"
          value={filters.email ?? ''}
          onChange={(e) => update({ email: e.target.value || undefined })}
        />
        <SelectField
          label="Account"
          value={filters.blocked === undefined ? '' : String(filters.blocked)}
          options={BLOCKED_OPTIONS}
          onChange={(e) =>
            update({ blocked: e.target.value === '' ? undefined : e.target.value === 'true' })
          }
        />
      </fieldset>
      <AsyncContent state={parents}>
        {({ data, pagination }) =>
          pagination.total === 0 ? (
            <p>Geen ouders gevonden.</p>
          ) : (
            <>
              <p>
                <strong>
                  {pagination.total} {pagination.total === 1 ? 'ouder' : 'ouders'}
                </strong>{' '}
                gevonden
              </p>
              <ul className="md:grid-cols-2 xl:grid-cols-3">
                {data.map((parent) => (
                  <ParentCard key={parent.id} parent={parent} onChanged={parents.reload} />
                ))}
              </ul>
              <PaginationControls
                pagination={pagination}
                onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
              />
            </>
          )
        }
      </AsyncContent>
    </section>
  );
}

/** A long address wraps after the "@" (brand.css only breaks inside a word as a last resort). */
function EmailWithBreak({ email }: { email: string }) {
  const at = email.indexOf('@');
  if (at < 0) return email;
  return (
    <>
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </>
  );
}

/** One parent account: only what the Backend shares with an administrator (no children). */
function ParentCard({ parent, onChanged }: { parent: AdminParent; onChanged: () => void }) {
  return (
    <li>
      <header>
        <hgroup>
          <Eyebrow>Account sinds {formatDate(parent.createdAt)}</Eyebrow>
          <h3>
            <EmailWithBreak email={parent.email} />
          </h3>
        </hgroup>
        <BlockedBadge blocked={parent.blocked} />
      </header>
      <footer>
        <BlockToggle
          subject={parent.email}
          blocked={parent.blocked}
          onChange={async (blocked) => {
            await adminApi.setParentBlocked(parent.id, blocked);
            onChanged();
          }}
        />
      </footer>
    </li>
  );
}
