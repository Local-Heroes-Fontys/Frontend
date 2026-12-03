import { fieldError } from '../../../shared/lib/forms';
import { TextAreaField, TextField } from '../../../shared/ui/form';
import type { ClubFormValues } from '../clubForm';

interface Props {
  values: ClubFormValues;
  onChange: (values: ClubFormValues) => void;
  error: unknown;
  /** "club." when the fields are nested in the request body, as in POST /api/admin/clubs. */
  errorPrefix?: string;
}

/** The club's fields, without a <form>: used by the club itself and by the administrator. */
export function ClubFields({ values, onChange, error, errorPrefix = '' }: Props) {
  const set = (field: keyof ClubFormValues) => (value: string) =>
    onChange({ ...values, [field]: value });
  const err = (field: keyof ClubFormValues) => fieldError(error, errorPrefix + field);

  return (
    <fieldset>
      <legend>Club</legend>
      <TextField label="Naam" value={values.name} onChange={(e) => set('name')(e.target.value)} error={err('name')} required />
      <TextAreaField label="Omschrijving (optioneel)" value={values.description} onChange={set('description')} error={err('description')} />
      <TextField label="Adres" value={values.address} onChange={(e) => set('address')(e.target.value)} error={err('address')} required />
      <TextField label="Contactpersoon (optioneel)" value={values.contactName} onChange={(e) => set('contactName')(e.target.value)} error={err('contactName')} />
      <TextField label="Telefoon (optioneel)" value={values.contactPhone} onChange={(e) => set('contactPhone')(e.target.value)} error={err('contactPhone')} />
      <TextField label="E-mail (optioneel)" type="email" value={values.contactEmail} onChange={(e) => set('contactEmail')(e.target.value)} error={err('contactEmail')} />
    </fieldset>
  );
}
