import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { useId } from 'react';

// Plain form fields: a label, the control and the field's error from a 400 response. No styling on
// purpose; the design team will style these in one place.

interface FieldProps {
  label: string;
  /** The Backend's message for this field, from `ApiError.fieldMessage(...)`. */
  error?: string;
}

function FieldWrapper({
  id,
  label,
  error,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label> {children}
      {error && <span role="alert"> {error}</span>}
    </div>
  );
}

export function TextField({
  label,
  error,
  ...input
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error}>
      <input id={id} {...input} />
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  error,
  value,
  onChange,
}: FieldProps & { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error}>
      <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} />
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
  options,
  ...select
}: FieldProps & { options: Option[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <FieldWrapper id={id} label={label} error={error}>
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
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />{' '}
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
