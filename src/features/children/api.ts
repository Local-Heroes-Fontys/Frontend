import { http } from '../../shared/api/httpClient';
import type { ListResponse } from '../../shared/api/types';
import type { Sport } from '../sports/api';

// Mirrors Backend src/types/children.types.ts.

export interface Child {
  id: number;
  name: string | null;
  birthYear: number;
  /** 1-12; null only for a child added before the month was asked. */
  birthMonth: number | null;
  /** Today's age, worked out by the Backend. */
  age: number;
  favouriteSports: Sport[];
}

/** POST and PUT body. PUT replaces everything, also the favourite sports. */
export interface ChildInput {
  name: string | null;
  birthYear: number;
  birthMonth: number;
  favouriteSportIds: number[];
}

export const childrenApi = {
  list: () => http.get<ListResponse<Child>>('/me/children').then((response) => response.data),
  get: (id: number) => http.get<Child>(`/me/children/${id}`),
  create: (input: ChildInput) => http.post<Child>('/me/children', input),
  update: (id: number, input: ChildInput) => http.put<Child>(`/me/children/${id}`, input),
  remove: (id: number) => http.delete(`/me/children/${id}`),
};

/**
 * "Sam (9 jaar)", or "Kind (9 jaar)" when the name is not shared. Not the database id: "Kind 16"
 * means nothing to a parent with one child. The age tells their children apart, and the form asks
 * for a name or nickname for that reason.
 */
export function childLabel(child: Pick<Child, 'name' | 'age'>): string {
  return `${child.name ?? 'Kind'} (${child.age} jaar)`;
}
