import { useState } from 'react';

import { useAsync } from '../../../shared/hooks/useAsync';
import { formatDate } from '../../../shared/lib/format';
import { AsyncContent } from '../../../shared/ui/AsyncContent';
import { PaginationControls } from '../../../shared/ui/PaginationControls';
import { BlockedBadge } from '../../../shared/ui/StatusBadge';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import type { AdminParentFilters } from '../api';
import { adminApi } from '../api';
import { BlockToggle } from '../components/BlockToggle';

const BLOCKED_OPTIONS = [
  { value: '', label: 'Alle' },
  { value: 'true', label: 'Geblokkeerd' },
  { value: 'false', label: 'Niet geblokkeerd' },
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
      <TextField
        label="E-mail bevat"
        value={filters.email ?? ''}
        onChange={(e) => update({ email: e.target.value || undefined })}
      />
      <SelectField
        label="Geblokkeerd"
        value={filters.blocked === undefined ? '' : String(filters.blocked)}
        options={BLOCKED_OPTIONS}
        onChange={(e) =>
          update({ blocked: e.target.value === '' ? undefined : e.target.value === 'true' })
        }
      />
      <AsyncContent state={parents}>
        {({ data, pagination }) => (
          <>
            {data.length === 0 && <p>Geen ouders gevonden.</p>}
            <ul>
              {data.map((parent) => (
                <li key={parent.id}>
                  <span className="grow">
                    {parent.email}
                    <span className="block text-sm text-gray-600">
                      Account sinds {formatDate(parent.createdAt)}
                    </span>
                  </span>
                  <BlockedBadge blocked={parent.blocked} />
                  <BlockToggle
                    subject={parent.email}
                    blocked={parent.blocked}
                    onChange={async (blocked) => {
                      await adminApi.setParentBlocked(parent.id, blocked);
                      parents.reload();
                    }}
                  />
                </li>
              ))}
            </ul>
            <PaginationControls
              pagination={pagination}
              onPageChange={(page) => setFilters((current) => ({ ...current, page }))}
            />
          </>
        )}
      </AsyncContent>
    </section>
  );
}
