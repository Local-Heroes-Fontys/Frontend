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
 * "Sam (9 jaar)". A child without a name is "Kind (9 jaar)", and "Kind 2 (9 jaar)" when the parent
 * has more children: the number is the child's place in the parent's own list, so two unnamed
 * children of the same age are still told apart. Not the database id: "Kind 16" means nothing to a
 * parent. Pass the parent's whole list (as the Backend sends it). It is required, so a new caller
 * can't forget it and show two unnamed children the same way again.
 */
export function childLabel(
  child: Pick<Child, 'id' | 'name' | 'age'>,
  allChildren: Pick<Child, 'id'>[],
): string {
  const place = allChildren.findIndex((other) => other.id === child.id) + 1;
  const unnamed = allChildren.length > 1 && place > 0 ? `Kind ${place}` : 'Kind';
  return `${child.name ?? unnamed} (${child.age} jaar)`;
}
