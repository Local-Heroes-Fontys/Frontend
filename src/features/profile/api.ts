import { http } from '../../shared/api/httpClient';

// Mirrors Backend src/types/parents.types.ts (ParentProfileResponse).

export interface Profile {
  id: number;
  email: string;
  /** null = not shared with clubs. */
  name: string | null;
  phone: string | null;
}

export type ProfileInput = Pick<Profile, 'name' | 'phone'>;

export const profileApi = {
  get: () => http.get<Profile>('/me/profile'),
  /** Replaces both fields: a field left blank is cleared. */
  update: (input: ProfileInput) => http.put<Profile>('/me/profile', input),
};
