import { http } from '../../shared/api/httpClient';
import type {
  Account,
  ChangePasswordInput,
  Credentials,
  LoginResponse,
  ParentSignupInput,
} from './types';

export const authApi = {
  signupParent: (input: ParentSignupInput) =>
    http.post<LoginResponse>('/auth/parents/signup', input),
  /** One login for every role: an email belongs to one account, and the response says its role. */
  login: (credentials: Credentials) => http.post<LoginResponse>('/auth/login', credentials),
  getMe: () => http.get<Account>('/auth/me'),
  changePassword: (input: ChangePasswordInput) => http.put<void>('/auth/password', input),
};
