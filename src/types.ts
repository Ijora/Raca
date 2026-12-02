export type AccountStatus = 'Unverified' | 'Verified' | 'Active' | 'Banned' | 'Locked';

export const ACCOUNT_STATUSES: AccountStatus[] = ['Unverified', 'Verified', 'Active', 'Banned', 'Locked'];

export interface Account {
  id: string;
  username: string;
  /** Stored as plain text in localStorage (the name is kept for compatibility with old data). */
  password_enc: string;
  status: AccountStatus;
  group_name: string;
  notes: string;
  created_at: string;
}

export interface GeneratorSettings {
  count: number;
  style: 'Mixed' | 'Short' | 'Natural' | 'Gaming';
  min_len: number;
  max_len: number;
  numbers: 'None' | 'Optional' | 'Always';
  separator: 'None' | 'Underscore' | 'Dot';
}

export type TabType = 'accounts' | 'generator' | 'data';
