import { Account, AccountStatus, ACCOUNT_STATUSES, GeneratorSettings } from './types';

const ACCOUNTS_KEY = 'accounts_db';
const GENERATOR_KEY = 'generator_settings';
/** Old versions kept a captcha API key and proxy settings here. It is no longer used and is removed on start. */
const LEGACY_CONFIG_KEY = 'app_config';

export const DEFAULT_GENERATOR_SETTINGS: GeneratorSettings = {
  count: 50,
  style: 'Mixed',
  min_len: 10,
  max_len: 14,
  numbers: 'Optional',
  separator: 'None',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    // Corrupted value: do not crash the whole app, start clean for this key.
    return fallback;
  }
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

function isStatus(value: unknown): value is AccountStatus {
  return typeof value === 'string' && (ACCOUNT_STATUSES as string[]).includes(value);
}

/** Turns anything that looks like an account into a clean Account, or null. */
export function normalizeAccount(value: unknown): Account | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const username = typeof v.username === 'string' ? v.username.trim() : '';
  if (!username) return null;
  const created = typeof v.created_at === 'string' && !Number.isNaN(Date.parse(v.created_at))
    ? v.created_at
    : new Date().toISOString();
  return {
    id: typeof v.id === 'string' && v.id ? v.id : newId(),
    username,
    password_enc: typeof v.password_enc === 'string' ? v.password_enc : '',
    status: isStatus(v.status) ? v.status : 'Unverified',
    group_name: typeof v.group_name === 'string' && v.group_name.trim() ? v.group_name.trim() : 'Default',
    notes: typeof v.notes === 'string' ? v.notes : '',
    created_at: created,
  };
}

export function removeLegacyData(): void {
  try {
    localStorage.removeItem(LEGACY_CONFIG_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function getAccounts(): Account[] {
  const data = readJson<unknown>(ACCOUNTS_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.map(normalizeAccount).filter((a): a is Account => a !== null);
}

export const ACCOUNTS_CHANGED_EVENT = 'raca:accounts-changed';

export function saveAccounts(accounts: Account[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(ACCOUNTS_CHANGED_EVENT));
}

export function addAccount(account: Account): void {
  saveAccounts([...getAccounts(), account]);
}

export function updateAccount(id: string, updates: Partial<Account>): void {
  const accounts = getAccounts();
  const idx = accounts.findIndex(a => a.id === id);
  if (idx !== -1) {
    accounts[idx] = { ...accounts[idx], ...updates, id };
    saveAccounts(accounts);
  }
}

export function deleteAccount(id: string): void {
  saveAccounts(getAccounts().filter(a => a.id !== id));
}

export function clearAccounts(): void {
  saveAccounts([]);
}

export interface ImportResult {
  added: number;
  skippedDuplicates: number;
  invalidLines: number;
}

/**
 * Parses "login:password" lines (one account per line). Only the first ":" splits,
 * so passwords may contain ":". Lines without a login are counted as invalid.
 */
export function parseAccountLines(text: string): { entries: { username: string; password: string }[]; invalid: number } {
  const entries: { username: string; password: string }[] = [];
  let invalid = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const sep = line.indexOf(':');
    const username = (sep === -1 ? line : line.slice(0, sep)).trim();
    const password = sep === -1 ? '' : line.slice(sep + 1);
    if (!username || /\s/.test(username)) {
      invalid++;
      continue;
    }
    entries.push({ username, password });
  }
  return { entries, invalid };
}

/** Adds accounts from "login:password" text. Existing usernames (case-insensitive) are skipped. */
export function importAccountLines(text: string, groupName = 'Imported'): ImportResult {
  const { entries, invalid } = parseAccountLines(text);
  const accounts = getAccounts();
  const seen = new Set(accounts.map(a => a.username.toLowerCase()));
  const group = groupName.trim() || 'Imported';
  let added = 0;
  let skippedDuplicates = 0;
  for (const { username, password } of entries) {
    const key = username.toLowerCase();
    if (seen.has(key)) {
      skippedDuplicates++;
      continue;
    }
    seen.add(key);
    accounts.push({
      id: newId(),
      username,
      password_enc: password,
      status: 'Unverified',
      group_name: group,
      notes: '',
      created_at: new Date().toISOString(),
    });
    added++;
  }
  saveAccounts(accounts);
  return { added, skippedDuplicates, invalidLines: invalid };
}

export function exportAccountLines(accounts: Account[]): string {
  return accounts.map(a => `${a.username}:${a.password_enc}`).join('\n');
}

interface Backup {
  format: 'raca-backup';
  version: 1;
  exported_at: string;
  accounts: Account[];
}

export function createBackup(): string {
  const backup: Backup = {
    format: 'raca-backup',
    version: 1,
    exported_at: new Date().toISOString(),
    accounts: getAccounts(),
  };
  return JSON.stringify(backup, null, 2);
}

/**
 * Restores a backup made by createBackup (a plain array of accounts is accepted too).
 * mode "replace" overwrites the list, "merge" adds accounts whose id and username are new.
 */
export function restoreBackup(json: string, mode: 'replace' | 'merge'): number {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('File is not valid JSON');
  }
  const list = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray((data as Backup).accounts)
      ? (data as Backup).accounts
      : null;
  if (!list) throw new Error('No accounts found in this file');
  const incoming = list.map(normalizeAccount).filter((a): a is Account => a !== null);

  if (mode === 'replace') {
    saveAccounts(incoming);
    return incoming.length;
  }
  const current = getAccounts();
  const ids = new Set(current.map(a => a.id));
  const names = new Set(current.map(a => a.username.toLowerCase()));
  let added = 0;
  for (const acc of incoming) {
    if (ids.has(acc.id) || names.has(acc.username.toLowerCase())) continue;
    current.push(acc);
    ids.add(acc.id);
    names.add(acc.username.toLowerCase());
    added++;
  }
  saveAccounts(current);
  return added;
}

export function getGeneratorSettings(): GeneratorSettings {
  const saved = readJson<Partial<GeneratorSettings>>(GENERATOR_KEY, {});
  return { ...DEFAULT_GENERATOR_SETTINGS, ...(saved && typeof saved === 'object' ? saved : {}) };
}

export function saveGeneratorSettings(settings: GeneratorSettings): void {
  localStorage.setItem(GENERATOR_KEY, JSON.stringify(settings));
}
