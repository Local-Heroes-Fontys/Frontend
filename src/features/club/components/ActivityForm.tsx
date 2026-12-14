import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';

import { useSubmit } from '../../../shared/hooks/useSubmit';
import { fieldError } from '../../../shared/lib/forms';
import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
  toOptions,
} from '../../../shared/lib/labels';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { SelectField, TextAreaField, TextField } from '../../../shared/ui/FormFields';
import type { Sport } from '../../sports/api';
import type {
  Activity,
  ActivityInput,
  CostFrequency,
  CostItem,
  LocationType,
  Schedule,
  Weekday,
} from '../../activities/types';

interface Props {
  sports: Sport[];
  /** The activity to edit; empty for a new one. */
  initial?: Activity;
  onSubmit: (input: ActivityInput) => Promise<unknown>;
}

const NEW_SLOT: Schedule = { dayOfWeek: 'WEDNESDAY', startTime: '17:00', endTime: '18:00' };
const NEW_COST: CostItem = { type: '', amount: '', frequency: 'MONTHLY' };

/**
 * BPMN process 4: "Create a new activity with all details" / "Edit an existing activity". Both go
 * to the administrator for review; an edited activity is hidden from parents until approved.
 */
export function ActivityForm({ sports, initial, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [sportId, setSportId] = useState(String(initial?.sport.id ?? sports[0]?.id ?? ''));
  const [minAge, setMinAge] = useState(String(initial?.minAge ?? ''));
  const [maxAge, setMaxAge] = useState(String(initial?.maxAge ?? ''));
  const [locationType, setLocationType] = useState<LocationType>(
    initial?.locationType ?? 'OUTDOOR',
  );
  const [location, setLocation] = useState(initial?.location ?? '');
  const [schedules, setSchedules] = useState<Schedule[]>(
    initial?.schedules.map(({ dayOfWeek, startTime, endTime }) => ({
      dayOfWeek,
      startTime,
      endTime,
    })) ?? [NEW_SLOT],
  );
  const [costItems, setCostItems] = useState<CostItem[]>(
    initial?.costItems.map(({ type, amount, frequency }) => ({ type, amount, frequency })) ?? [],
  );
  const { submit, submitting, error } = useSubmit(onSubmit);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit({
      name,
      description,
      sportId: Number(sportId),
      minAge: Number(minAge),
      maxAge: Number(maxAge),
      locationType,
      location,
      schedules,
      costItems,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <p>
        Na het opslaan beoordeelt de beheerder de activiteit. Tot die tijd zien ouders haar niet.
      </p>
      <TextField
        label="Naam"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldError(error, 'name')}
        required
      />
      <TextAreaField
        label="Omschrijving"
        required
        value={description}
        onChange={setDescription}
        error={fieldError(error, 'description')}
      />
      <SelectField
        label="Sport"
        value={sportId}
        options={sports.map((sport) => ({ value: String(sport.id), label: sport.name }))}
        onChange={(e) => setSportId(e.target.value)}
        error={fieldError(error, 'sportId')}
      />
      <TextField
        label="Minimum leeftijd"
        type="number"
        value={minAge}
        onChange={(e) => setMinAge(e.target.value)}
        error={fieldError(error, 'minAge')}
        required
      />
      <TextField
        label="Maximum leeftijd"
        type="number"
        value={maxAge}
        onChange={(e) => setMaxAge(e.target.value)}
        error={fieldError(error, 'maxAge')}
        required
      />
      <SelectField
        label="Binnen of buiten"
        value={locationType}
        options={toOptions(LOCATION_TYPE_LABELS)}
        onChange={(e) => setLocationType(e.target.value as LocationType)}
      />
      <TextField
        label="Locatie"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        error={fieldError(error, 'location')}
        required
      />

      <ListEditor
        legend="Tijden (minstens één)"
        itemLegend="Tijd"
        items={schedules}
        onChange={setSchedules}
        newItem={NEW_SLOT}
        error={error}
        errorField="schedules"
        renderItem={(slot, update, index) => (
          <>
            <SelectField
              label="Dag"
              value={slot.dayOfWeek}
              options={toOptions(WEEKDAY_LABELS)}
              onChange={(e) => update({ dayOfWeek: e.target.value as Weekday })}
            />
            <TextField
              label="Van"
              type="time"
              required
              value={slot.startTime}
              onChange={(e) => update({ startTime: e.target.value })}
              error={fieldError(error, `schedules.${index}.startTime`)}
            />
            <TextField
              label="Tot"
              type="time"
              required
              value={slot.endTime}
              onChange={(e) => update({ endTime: e.target.value })}
              error={fieldError(error, `schedules.${index}.endTime`)}
            />
          </>
        )}
      />

      <ListEditor
        legend="Kosten (leeg = gratis)"
        itemLegend="Kostenpost"
        items={costItems}
        onChange={setCostItems}
        newItem={NEW_COST}
        error={error}
        errorField="costItems"
        renderItem={(item, update, index) => (
          <>
            <TextField
              label="Soort (bijv. Contributie)"
              required
              value={item.type}
              onChange={(e) => update({ type: e.target.value })}
              error={fieldError(error, `costItems.${index}.type`)}
            />
            {/* Kept as text: amounts are exact strings like "12.50", never JavaScript numbers. */}
            <TextField
              label="Bedrag (€)"
              inputMode="decimal"
              required
              value={item.amount}
              onChange={(e) => update({ amount: e.target.value })}
              error={fieldError(error, `costItems.${index}.amount`)}
            />
            <SelectField
              label="Hoe vaak"
              value={item.frequency}
              options={toOptions(COST_FREQUENCY_LABELS)}
              onChange={(e) => update({ frequency: e.target.value as CostFrequency })}
            />
          </>
        )}
      />

      <ErrorMessage error={error} />
      <button type="submit" disabled={submitting}>
        Opslaan en ter beoordeling versturen
      </button>
    </form>
  );
}

interface ListEditorProps<T> {
  legend: string;
  /** The title of one row, numbered: "Tijd 1", "Kostenpost 2". */
  itemLegend: string;
  items: T[];
  onChange: (items: T[]) => void;
  newItem: T;
  error: unknown;
  errorField: string;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}

/** A list of rows that can be added and removed, e.g. time slots or cost items. */
function ListEditor<T>({
  legend,
  itemLegend,
  items,
  onChange,
  newItem,
  error,
  errorField,
  renderItem,
}: ListEditorProps<T>) {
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
      {fieldError(error, errorField) && <p role="alert">{fieldError(error, errorField)}</p>}
      <button type="button" onClick={() => onChange([...items, newItem])}>
        Toevoegen
      </button>
    </fieldset>
  );
}
