import { http } from '../../shared/api/httpClient';
import type {
  Account,
  ChangePasswordInput,
  Credentials,
  LoginResponse,
  ParentSignupInput,
  Role,
} from './types';

// Each role has its own login URL on the Backend.
const LOGIN_PATHS: Record<Role, string> = {
  parent: '/auth/parents/login',
  club_representative: '/auth/club-representatives/login',
  administrator: '/auth/administrators/login',
};

export const authApi = {
  signupParent: (input: ParentSignupInput) =>
    http.post<LoginResponse>('/auth/parents/signup', input),
  login: (role: Role, credentials: Credentials) =>
    http.post<LoginResponse>(LOGIN_PATHS[role], credentials),
  getMe: () => http.get<Account>('/auth/me'),
  changePassword: (input: ChangePasswordInput) => http.put<void>('/auth/password', input),
};
