import { useAsync } from '../../../shared/hooks/useAsync';
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue';
import { formatDate } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { BlockedBadge } from '../../../shared/ui/StatusBadge';
import type { AdminParent, AdminParentFilters } from '../api';
import { adminApi } from '../api';
import { BlockToggle } from '../components/BlockToggle';
import { useParentFilters } from '../useParentFilters';

// The same words as BlockedBadge on the cards.
const BLOCKED_OPTIONS = [
  { value: '', label: 'Alle' },
  { value: 'false', label: 'Actief' },
  { value: 'true', label: 'Geblokkeerd' },
];

/** Parent accounts, searchable by email, with blocking (e.g. after misuse). */
export function AdminParentsPage() {
  const [filters, setFilters] = useParentFilters();
  // The email field searches once typing pauses, not for every letter; the other filters and the
  // page load at once.
  const email = useDebouncedValue(filters.email);
  const request = { ...filters, email };
  const parents = useAsync(() => adminApi.listParents(request), JSON.stringify(request));
  // Changing a filter starts again at page 1.
  const update = (patch: AdminParentFilters, options?: { typing?: boolean }) =>
    setFilters({ ...filters, ...patch, page: 1 }, options);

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
          onChange={(e) => update({ email: e.target.value || undefined }, { typing: true })}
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
              <table>
                <thead>
                  <tr>
                    <th scope="col">E-mail</th>
                    <th scope="col">Account sinds</th>
                    <th scope="col">Account</th>
                    <th scope="col">
                      <span className="sr-only">Acties</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((parent) => (
                    <ParentRow key={parent.id} parent={parent} onChanged={parents.reload} />
                  ))}
                </tbody>
              </table>
              <PaginationControls
                pagination={pagination}
                onPageChange={(page) => setFilters({ ...filters, page })}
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

/**
 * One parent account: only what the Backend shares with an administrator (no children). The
 * `data-label`s name the cells on a phone, where the table's header row is hidden (brand.css).
 */
function ParentRow({ parent, onChanged }: { parent: AdminParent; onChanged: () => void }) {
  return (
    <tr>
      <th scope="row">
        <EmailWithBreak email={parent.email} />
      </th>
      <td data-label="Account sinds">{formatDate(parent.createdAt)}</td>
      <td data-label="Account">
        <BlockedBadge blocked={parent.blocked} />
      </td>
      <td>
        <BlockToggle
          subject={parent.email}
          blocked={parent.blocked}
          onChange={async (blocked) => {
            await adminApi.setParentBlocked(parent.id, blocked);
            onChanged();
          }}
        />
      </td>
    </tr>
  );
}
