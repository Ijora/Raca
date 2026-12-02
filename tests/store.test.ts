import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addAccount,
  clearAccounts,
  createBackup,
  deleteAccount,
  exportAccountLines,
  getAccounts,
  getGeneratorSettings,
  importAccountLines,
  newId,
  parseAccountLines,
  removeLegacyData,
  restoreBackup,
  updateAccount,
  ACCOUNTS_CHANGED_EVENT,
  DEFAULT_GENERATOR_SETTINGS,
} from '../src/store';
import { Account } from '../src/types';

function acc(username: string, extra: Partial<Account> = {}): Account {
  return {
    id: newId(),
    username,
    password_enc: 'pw',
    status: 'Active',
    group_name: 'Main',
    notes: '',
    created_at: new Date().toISOString(),
    ...extra,
  };
}

beforeEach(() => localStorage.clear());

describe('accounts CRUD', () => {
  it('adds, updates and deletes', () => {
    const a = acc('alpha');
    addAccount(a);
    addAccount(acc('beta'));
    expect(getAccounts().map(x => x.username)).toEqual(['alpha', 'beta']);

    updateAccount(a.id, { status: 'Banned', notes: 'n' });
    expect(getAccounts()[0]).toMatchObject({ id: a.id, status: 'Banned', notes: 'n' });

    deleteAccount(a.id);
    expect(getAccounts().map(x => x.username)).toEqual(['beta']);

    clearAccounts();
    expect(getAccounts()).toEqual([]);
  });

  it('fires a change event on save', () => {
    const spy = vi.fn();
    window.addEventListener(ACCOUNTS_CHANGED_EVENT, spy);
    addAccount(acc('x'));
    expect(spy).toHaveBeenCalledTimes(1);
    window.removeEventListener(ACCOUNTS_CHANGED_EVENT, spy);
  });

  it('survives corrupted storage instead of crashing the app', () => {
    localStorage.setItem('accounts_db', '{not json');
    expect(getAccounts()).toEqual([]);
    localStorage.setItem('accounts_db', '{"a":1}');
    expect(getAccounts()).toEqual([]);
  });

  it('reads old records (with proxy fields, bad status) and normalizes them', () => {
    localStorage.setItem(
      'accounts_db',
      JSON.stringify([
        { id: '1', username: ' old ', password_enc: 'p', status: 'Weird', group_name: '', notes: 'x', created_at: 'nope', proxy: '1.2.3.4:80' },
        { username: '' },
        null,
      ]),
    );
    const list = getAccounts();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: '1', username: 'old', status: 'Unverified', group_name: 'Default' });
    expect(list[0]).not.toHaveProperty('proxy');
    expect(Number.isNaN(Date.parse(list[0].created_at))).toBe(false);
  });
});

describe('import / export login:password', () => {
  it('parses lines, keeps ":" inside passwords, skips comments and bad lines', () => {
    const { entries, invalid } = parseAccountLines('a:1\r\n\n# comment\nb:pa:ss\nc\n has space:x\n:nologin');
    expect(entries).toEqual([
      { username: 'a', password: '1' },
      { username: 'b', password: 'pa:ss' },
      { username: 'c', password: '' },
    ]);
    expect(invalid).toBe(2);
  });

  it('imports into a group and skips duplicates (case-insensitive)', () => {
    addAccount(acc('Alpha'));
    const r = importAccountLines('alpha:1\nbeta:2\nBETA:3\ngamma:4', 'Batch');
    expect(r).toEqual({ added: 2, skippedDuplicates: 2, invalidLines: 0 });
    const list = getAccounts();
    expect(list.map(a => a.username)).toEqual(['Alpha', 'beta', 'gamma']);
    expect(list[1]).toMatchObject({ group_name: 'Batch', password_enc: '2', status: 'Unverified' });
  });

  it('round-trips through export', () => {
    importAccountLines('u1:p1\nu2:p:2');
    expect(exportAccountLines(getAccounts())).toBe('u1:p1\nu2:p:2');
  });
});

describe('backup / restore', () => {
  it('replace restores exactly the backup', () => {
    addAccount(acc('one'));
    addAccount(acc('two'));
    const backup = createBackup();
    clearAccounts();
    addAccount(acc('other'));
    expect(restoreBackup(backup, 'replace')).toBe(2);
    expect(getAccounts().map(a => a.username)).toEqual(['one', 'two']);
  });

  it('merge adds only new accounts', () => {
    addAccount(acc('one'));
    const backup = createBackup();
    addAccount(acc('two'));
    const plainArray = JSON.stringify([acc('three'), acc('ONE')]);
    expect(restoreBackup(backup, 'merge')).toBe(0);
    expect(restoreBackup(plainArray, 'merge')).toBe(1);
    expect(getAccounts().map(a => a.username)).toEqual(['one', 'two', 'three']);
  });

  it('rejects files that are not backups', () => {
    expect(() => restoreBackup('hello', 'merge')).toThrow('not valid JSON');
    expect(() => restoreBackup('{"x":1}', 'merge')).toThrow('No accounts');
  });
});

describe('settings and legacy data', () => {
  it('fills missing generator settings with defaults', () => {
    expect(getGeneratorSettings()).toEqual(DEFAULT_GENERATOR_SETTINGS);
    localStorage.setItem('generator_settings', JSON.stringify({ count: 7 }));
    expect(getGeneratorSettings()).toEqual({ ...DEFAULT_GENERATOR_SETTINGS, count: 7 });
    localStorage.setItem('generator_settings', 'garbage');
    expect(getGeneratorSettings()).toEqual(DEFAULT_GENERATOR_SETTINGS);
  });

  it('removes the old captcha / proxy config from storage', () => {
    localStorage.setItem('app_config', JSON.stringify({ yescaptcha_api_key: 'secret' }));
    removeLegacyData();
    expect(localStorage.getItem('app_config')).toBeNull();
  });
});
