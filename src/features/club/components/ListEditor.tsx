import type { ReactNode } from 'react';

import { fieldError } from '../../../shared/lib/forms';

interface Props<T> {
  legend: string;
  /** The title of one row, numbered: "Tijd 1", "Kostenpost 2". */
  itemLegend: string;
  items: T[];
  onChange: (items: T[]) => void;
  newItem: T;
  error: unknown;
  errorField: string;
  /** A message from the form itself (e.g. an empty list), shown where the Backend's error goes. */
  message?: string;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}

/**
 * A list of rows that can be added and removed, e.g. time slots or cost items. Only the activity
 * form uses it; move it to shared/ui when a second feature needs it.
 */
export function ListEditor<T>({
  legend,
  itemLegend,
  items,
  onChange,
  newItem,
  error,
  errorField,
  message,
  renderItem,
}: Props<T>) {
  const alert = message ?? fieldError(error, errorField);
  const update = (index: number) => (patch: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <fieldset>
      <legend>{legend}</legend>
      {items.map((item, index) => (
        // The index is the identity here: rows have no id until the Backend saves them. Each row is
        // its own box with a title, so it is clear which fields "Verwijderen" removes.
        <fieldset key={index}>
          <legend>
            {itemLegend} {index + 1}
          </legend>
          {renderItem(item, update(index), index)}
          <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))}>
            Verwijderen
          </button>
        </fieldset>
      ))}
      {alert && <p role="alert">{alert}</p>}
      <button type="button" onClick={() => onChange([...items, newItem])}>
        Toevoegen
      </button>
    </fieldset>
  );
}
