// Mirrors Backend src/types/auth.types.ts. Keep in step when the API changes.

export type Role = 'parent' | 'club_representative' | 'administrator';

export interface ParentAccount {
  role: 'parent';
  id: number;
  email: string;
  name: string | null;
  phone: string | null;
}

export interface RepresentativeAccount {
  role: 'club_representative';
  id: number;
  name: string;
  email: string;
  clubId: number;
  /** True until the temporary password from the administrator is replaced. */
  mustChangePassword: boolean;
}

export interface AdministratorAccount {
  role: 'administrator';
  id: number;
  name: string;
  email: string;
}

export type Account = ParentAccount | RepresentativeAccount | AdministratorAccount;

export interface LoginResponse {
  token: string;
  account: Account;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface ParentSignupInput extends Credentials {
  name: string | null;
  phone: string | null;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}
