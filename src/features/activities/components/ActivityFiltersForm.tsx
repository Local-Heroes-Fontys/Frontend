import { toOptionalNumber } from '../../../shared/lib/forms';
import { SelectField, TextField } from '../../../shared/ui/FormFields';
import type { Child } from '../../children/api';
import { childLabel } from '../../children/api';
import type { Sport } from '../../sports/api';
import type { ActivityFilters } from '../types';

interface Props {
  filters: ActivityFilters;
  sports: Sport[];
  /** Only for a logged-in parent: filter for one child (age + favourite sports). */
  childList?: Child[];
  onChange: (filters: ActivityFilters) => void;
}

/** BPMN process 1: "Browse and filter activities". Changing a filter starts at page 1 again. */
export function ActivityFiltersForm({ filters, sports, childList, onChange }: Props) {
  const change = (patch: ActivityFilters) => onChange({ ...filters, ...patch, page: 1 });

  return (
    <fieldset className="grid gap-4 sm:grid-cols-3">
      <legend>Filters</legend>
      {childList && childList.length > 0 && (
        <SelectField
          label="Voor kind"
          value={filters.childId ?? ''}
          options={[
            { value: '', label: 'Alle activiteiten' },
            ...childList.map((child) => ({
              value: String(child.id),
              label: childLabel(child, childList),
            })),
          ]}
          // A child brings its own age, so the age filter is cleared (the API refuses both).
          onChange={(e) => change({ childId: toOptionalNumber(e.target.value), age: undefined })}
        />
      )}
      <SelectField
        label="Sport"
        value={filters.sportId ?? ''}
        options={[
          { value: '', label: 'Alle sporten' },
          ...sports.map((sport) => ({ value: String(sport.id), label: sport.name })),
        ]}
        onChange={(e) => change({ sportId: toOptionalNumber(e.target.value) })}
      />
      {filters.childId === undefined && (
        <TextField
          label="Leeftijd"
          type="number"
          min={0}
          max={99}
          value={filters.age ?? ''}
          onChange={(e) => change({ age: toOptionalNumber(e.target.value) })}
        />
      )}
      {filters.childId !== undefined && (
        <p className="sm:col-span-3">
          Je ziet activiteiten die passen bij de leeftijd en de favoriete sporten van dit kind.
        </p>
      )}
    </fieldset>
  );
}
