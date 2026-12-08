import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { useId } from 'react';

import { useBrandLook } from '../hooks/useBrandLook';

// Plain form fields: a label, the control and the field's error from a 400 response. Their look
// comes from skeleton.css or brand.css (the page's `.skeleton` or `.brand`), so no styling here.
//
// The rule for every form: a field the user may leave empty gets `optional`, which adds
// "(optioneel)" to the label. Everything else must be filled in, so give it `required` too.

interface FieldProps {
  label: string;
  /** The Backend's message for this field, from `ApiError.fieldMessage(...)`. */
  error?: string;
  /** May be left empty: the label then says "(optioneel)". */
  optional?: boolean;
}

/** " (optioneel)" after a label or a legend, lighter than the label itself. */
export function OptionalMark() {
  const colour = useBrandLook() ? 'text-body' : 'text-gray-500';
  return <span className={`font-normal ${colour}`}> (optioneel)</span>;
}

function FieldWrapper({
  id,
  label,
  error,
  optional,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id}>
        {label}
        {optional && <OptionalMark />}
      </label>{' '}
      {children}
      {error && <span role="alert"> {error}</span>}
    </div>
  );
}

export function TextField({
  label,
  error,
  optional,
  ...input
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error} optional={optional}>
      <input id={id} {...input} />
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  error,
  optional,
  required,
  value,
  onChange,
}: FieldProps & { value: string; onChange: (value: string) => void; required?: boolean }) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error} optional={optional}>
      <textarea
        id={id}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </FieldWrapper>
  );
}

export interface Option {
  value: string;
  label: string;
}

export function SelectField({
  label,
  error,
  optional,
  options,
  ...select
}: FieldProps & { options: Option[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error} optional={optional}>
      <select id={id} {...select}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />{' '}
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
