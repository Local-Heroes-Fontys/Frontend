import { blankToNull } from '../../shared/lib/forms';
import type { ClubInput } from './api';

// Turns a club into form state and back. Kept out of ClubForm.tsx, which only exports components.

/** The form state: every field as text, so empty inputs work. */
export interface ClubFormValues {
  name: string;
  description: string;
  address: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
}

export const EMPTY_CLUB_FORM: ClubFormValues = {
  name: '',
  description: '',
  address: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
};

export function toClubFormValues(club: ClubInput): ClubFormValues {
  return {
    name: club.name,
    description: club.description ?? '',
    address: club.address,
    contactName: club.contactName ?? '',
    contactPhone: club.contactPhone ?? '',
    contactEmail: club.contactEmail ?? '',
  };
}

/** Optional fields left blank become null ("not shared"). */
export function toClubInput(values: ClubFormValues): ClubInput {
  return {
    name: values.name,
    description: blankToNull(values.description),
    address: values.address,
    contactName: blankToNull(values.contactName),
    contactPhone: blankToNull(values.contactPhone),
    contactEmail: blankToNull(values.contactEmail),
  };
}
