import type { FormEvent, ReactNode } from 'react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';

import { isApiError } from '../../../shared/api/ApiError';
import { useSubmit } from '../../../shared/hooks/useSubmit';
import { formatEuro } from '../../../shared/lib/format';
import { fieldError } from '../../../shared/lib/forms';
import {
  COST_FREQUENCY_LABELS,
  LOCATION_TYPE_LABELS,
  WEEKDAY_LABELS,
  toOptions,
} from '../../../shared/lib/labels';
import { Actions } from '../../../shared/ui/Actions';
import { ErrorMessage } from '../../../shared/ui/ErrorMessage';
import { Eyebrow } from '../../../shared/ui/Eyebrow';
import { SelectField, TextAreaField, TextField } from '../../../shared/ui/FormFields';
import { LeaveFormDialog } from '../../../shared/ui/LeaveFormDialog';
import { ProgressBar } from '../../../shared/ui/ProgressBar';
import { checkStep } from '../activityFormChecks';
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
  /** "Terug" on the first step: leave the form without saving. */
  onCancel: () => void;
}

const NEW_SLOT: Schedule = { dayOfWeek: 'WEDNESDAY', startTime: '17:00', endTime: '18:00' };
const NEW_COST: CostItem = { type: '', amount: '', frequency: 'MONTHLY' };

/**
 * The form in four short steps instead of one long page. Each step names the fields it shows, so a
 * Backend error on one of them sends the club back to that step. The last step is a check of
 * everything before it goes to the administrator.
 */
const STEPS: { title: string; fields: string[] }[] = [
  { title: 'Over de activiteit', fields: ['name', 'description', 'sportId', 'minAge', 'maxAge'] },
  { title: 'Waar en wanneer', fields: ['locationType', 'location', 'schedules'] },
  { title: 'Kosten', fields: ['costItems'] },
  { title: 'Controleren en versturen', fields: [] },
];
const LAST_STEP = STEPS.length;

/** The first step with a Backend error on one of its fields (incl. `schedules.0.startTime`). */
function stepWithError(error: unknown): number | undefined {
  if (!isApiError(error)) return undefined;
  const invalid = error.details.map((issue) => issue.field);
  const index = STEPS.findIndex((step) =>
    step.fields.some((field) =>
      invalid.some((name) => name === field || name.startsWith(`${field}.`)),
    ),
  );
  return index === -1 ? undefined : index + 1;
}

/**
 * BPMN process 4: "Create a new activity with all details" / "Edit an existing activity". Both go
 * to the administrator for review; an edited activity is hidden from parents until approved.
 */
export function ActivityForm({ sports, initial, onSubmit, onCancel }: Props) {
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
  const [step, setStep] = useState(1);
  const stepTitle = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);

  // "Volgende" is at the bottom of a step: after it, the page would stay scrolled down and focus on
  // the button, so a screen reader wouldn't hear the new step. Each new step (also when the Backend
  // sends the club back) starts at its title instead. Not on the first render: the page opens normally.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    stepTitle.current?.focus({ preventScroll: true });
    // index.css's scroll-padding keeps it clear of the sticky header.
    stepTitle.current?.scrollIntoView({ block: 'start' });
  }, [step]);

  // The step lives only in this component, so leaving the page loses everything typed. When
  // something was changed, every way out (the browser's back button, "Terug" on step 1, "Terug naar
  // mijn activiteiten") asks first. Saving leaves without asking.
  const current = JSON.stringify({
    name,
    description,
    sportId,
    minAge,
    maxAge,
    locationType,
    location,
    schedules,
    costItems,
  });
  const [start] = useState(current);
  const saving = useRef(false);
  const blocker = useBlocker(() => current !== start && !saving.current);
  // The step the club tried to leave with mistakes. Its messages then follow what the club types,
  // so each one goes as soon as that field is right.
  const [checkedStep, setCheckedStep] = useState<number>();
  const { submit, submitting, error, reset } = useSubmit(async (input: ActivityInput) => {
    saving.current = true;
    try {
      await onSubmit(input);
    } catch (err) {
      saving.current = false;
      // The Backend checks more than the browser (e.g. minimum age <= maximum age): show the step
      // with the field it complains about, where its message is.
      const back = stepWithError(err);
      if (back) setStep(back);
      throw err;
    }
  });

  // Moving to another step clears the Backend's error: it belongs to the attempt that was sent, and
  // the club may have fixed it. Sending again checks everything once more. (The Backend sending the
  // club back to a step uses setStep, so that error stays.)
  function goToStep(next: number) {
    reset();
    setCheckedStep(undefined);
    setStep(next);
  }

  const problems =
    checkedStep === step
      ? checkStep(step, { name, description, minAge, maxAge, location, schedules, costItems })
      : {};
  /** The form's own message for a field, else the Backend's. */
  const problem = (field: string) => problems[field] ?? fieldError(error, field);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // Only the fields of this step are on the page, so the browser has checked those; the
    // Backend checks everything once more when the last step sends it.
    if (step < LAST_STEP) {
      // The browser has checked `required`; the rest of this step's rules are checked here.
      const found = checkStep(step, {
        name,
        description,
        minAge,
        maxAge,
        location,
        schedules,
        costItems,
      });
      if (Object.keys(found).length > 0) {
        setCheckedStep(step);
        return;
      }
      goToStep(step + 1);
      return;
    }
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

  const sportName = sports.find((sport) => String(sport.id) === sportId)?.name ?? '';

  return (
    <form onSubmit={handleSubmit}>
      <Eyebrow>
        Stap {step} van {LAST_STEP}
      </Eyebrow>
      <h2 ref={stepTitle} tabIndex={-1}>
        <span className="sr-only">
          Stap {step} van {LAST_STEP}:{' '}
        </span>
        {STEPS[step - 1].title}
      </h2>
      <ProgressBar value={step} max={LAST_STEP} label="Voortgang" />

      {step === 1 && (
        <>
          <TextField
            label="Naam"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={problem('name')}
            required
          />
          <TextAreaField
            label="Omschrijving"
            required
            value={description}
            onChange={setDescription}
            error={problem('description')}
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
            error={problem('minAge')}
            required
          />
          <TextField
            label="Maximum leeftijd"
            type="number"
            value={maxAge}
            onChange={(e) => setMaxAge(e.target.value)}
            error={problem('maxAge')}
            required
          />
        </>
      )}

      {step === 2 && (
        <>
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
            error={problem('location')}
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
            message={problems.schedules}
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
                  error={problem(`schedules.${index}.startTime`)}
                />
                <TextField
                  label="Tot"
                  type="time"
                  required
                  value={slot.endTime}
                  onChange={(e) => update({ endTime: e.target.value })}
                  error={problem(`schedules.${index}.endTime`)}
                />
              </>
            )}
          />
        </>
      )}

      {step === 3 && (
        <ListEditor
          legend="Kosten (leeg = gratis)"
          itemLegend="Kostenpost"
          items={costItems}
          onChange={setCostItems}
          newItem={NEW_COST}
          error={error}
          errorField="costItems"
          message={problems.costItems}
          renderItem={(item, update, index) => (
            <>
              <TextField
                label="Soort (bijv. Contributie)"
                required
                value={item.type}
                onChange={(e) => update({ type: e.target.value })}
                error={problem(`costItems.${index}.type`)}
              />
              {/* Kept as text: amounts are exact strings like "12.50", never JavaScript numbers. */}
              <TextField
                label="Bedrag (€)"
                inputMode="decimal"
                required
                value={item.amount}
                onChange={(e) => update({ amount: e.target.value })}
                error={problem(`costItems.${index}.amount`)}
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
      )}

      {step === LAST_STEP && (
        <Summary
          name={name}
          description={description}
          sportName={sportName}
          minAge={minAge}
          maxAge={maxAge}
          locationType={locationType}
          location={location}
          schedules={schedules}
          costItems={costItems}
          onEdit={goToStep}
        />
      )}

      <ErrorMessage error={error} />
      <LeaveFormDialog blocker={blocker} />
      <Actions>
        <button type="submit" disabled={submitting}>
          {step < LAST_STEP
            ? `Volgende: ${STEPS[step].title.toLowerCase()}`
            : 'Opslaan en ter beoordeling versturen'}
        </button>
        {/* On the first step "Terug" leaves the form, so every step has a way back. */}
        <button
          type="button"
          disabled={submitting}
          onClick={() => (step > 1 ? goToStep(step - 1) : onCancel())}
        >
          Terug
        </button>
      </Actions>
    </form>
  );
}

interface SummaryProps {
  name: string;
  description: string;
  sportName: string;
  minAge: string;
  maxAge: string;
  locationType: LocationType;
  location: string;
  schedules: Schedule[];
  costItems: CostItem[];
  /** Opens a step again to change something. */
  onEdit: (step: number) => void;
}

/** The last step: everything at a glance, each part with a way back to its step. */
function Summary(props: SummaryProps) {
  const { schedules, costItems, onEdit } = props;
  return (
    <>
      <p>
        Klopt alles? Na het versturen beoordeelt de beheerder de activiteit. Tot die tijd zien
        ouders haar niet.
      </p>
      <section>
        <h3>{STEPS[0].title}</h3>
        <dl>
          <dt>Naam</dt>
          <dd>{props.name}</dd>
          <dt>Sport</dt>
          <dd>{props.sportName}</dd>
          <dt>Leeftijd</dt>
          <dd>
            {props.minAge}-{props.maxAge} jaar
          </dd>
          <dt>Omschrijving</dt>
          <dd>{props.description}</dd>
        </dl>
        <EditStepButton step={1} onEdit={onEdit} />
      </section>
      <section>
        <h3>{STEPS[1].title}</h3>
        <dl>
          <dt>Waar</dt>
          <dd>
            {LOCATION_TYPE_LABELS[props.locationType]}, {props.location}
          </dd>
          <dt>Wanneer</dt>
          <dd>
            {schedules
              .map((slot) => `${WEEKDAY_LABELS[slot.dayOfWeek]} ${slot.startTime}-${slot.endTime}`)
              .join(', ')}
          </dd>
        </dl>
        <EditStepButton step={2} onEdit={onEdit} />
      </section>
      <section>
        <h3>{STEPS[2].title}</h3>
        {costItems.length === 0 ? (
          <p>Gratis</p>
        ) : (
          // Each item with its own frequency; never one total (Backend docs/activities.md).
          <dl>
            {costItems.map((item, index) => (
              <Fragment key={index}>
                <dt>{item.type}</dt>
                <dd>
                  {formatEuro(item.amount)} {COST_FREQUENCY_LABELS[item.frequency].toLowerCase()}
                </dd>
              </Fragment>
            ))}
          </dl>
        )}
        <EditStepButton step={3} onEdit={onEdit} />
      </section>
    </>
  );
}

function EditStepButton({ step, onEdit }: { step: number; onEdit: (step: number) => void }) {
  return (
    <Actions>
      <button type="button" onClick={() => onEdit(step)}>
        Wijzig {STEPS[step - 1].title.toLowerCase()}
      </button>
    </Actions>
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
  /** A message from the form itself (e.g. an empty list), shown where the Backend's error goes. */
  message?: string;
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
  message,
  renderItem,
}: ListEditorProps<T>) {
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
