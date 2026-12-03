import { fieldError } from '../../../shared/lib/forms';
import { TextField } from '../../../shared/ui/FormFields';
import type { NewRepresentativeInput } from '../api';

interface Props {
  values: NewRepresentativeInput;
  onChange: (values: NewRepresentativeInput) => void;
  error: unknown;
  /** "representative." when nested in the request body, as in POST /api/admin/clubs. */
  errorPrefix?: string;
}

/** A club representative's account; the administrator passes the temporary password on. */
export function RepresentativeFields({ values, onChange, error, errorPrefix = '' }: Props) {
  const set = (field: keyof NewRepresentativeInput) => (value: string) =>
    onChange({ ...values, [field]: value });
  const err = (field: keyof NewRepresentativeInput) => fieldError(error, errorPrefix + field);

  return (
    <fieldset>
      <legend>Vertegenwoordiger</legend>
      <TextField
        label="Naam"
        value={values.name}
        onChange={(e) => set('name')(e.target.value)}
        error={err('name')}
        required
      />
      <TextField
        label="E-mail"
        type="email"
        value={values.email}
        onChange={(e) => set('email')(e.target.value)}
        error={err('email')}
        required
      />
      <TextField
        label="Tijdelijk wachtwoord (moet bij de eerste keer inloggen worden gewijzigd)"
        value={values.temporaryPassword}
        onChange={(e) => set('temporaryPassword')(e.target.value)}
        error={err('temporaryPassword')}
        required
      />
    </fieldset>
  );
}
