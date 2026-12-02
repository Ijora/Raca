import { describe, expect, it } from 'vitest';
import { generatePassword, generateUsernames, MAX_USERNAMES } from '../src/generator';
import { GeneratorSettings } from '../src/types';

const base: GeneratorSettings = {
  count: 50,
  style: 'Mixed',
  min_len: 6,
  max_len: 20,
  numbers: 'Optional',
  separator: 'None',
};

describe('generateUsernames', () => {
  it('returns the requested number of unique names', () => {
    const names = generateUsernames(base);
    expect(names).toHaveLength(50);
    expect(new Set(names.map(n => n.toLowerCase())).size).toBe(50);
  });

  it.each(['Mixed', 'Short', 'Natural', 'Gaming'] as const)('respects length and charset for %s', style => {
    const names = generateUsernames({ ...base, style, min_len: 6, max_len: 12, count: 20, separator: 'Underscore' });
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) {
      expect(n.length).toBeGreaterThanOrEqual(6);
      expect(n.length).toBeLessThanOrEqual(12);
      expect(n).toMatch(/^[A-Za-z0-9_]+$/);
    }
  });

  it('always adds digits when numbers = Always', () => {
    const names = generateUsernames({ ...base, numbers: 'Always', count: 30 });
    for (const n of names) expect(n).toMatch(/\d{2}$/);
  });

  it('never adds digits when numbers = None', () => {
    const names = generateUsernames({ ...base, numbers: 'None', count: 30 });
    for (const n of names) expect(n).not.toMatch(/\d/);
  });

  it('accepts min and max swapped instead of returning nothing', () => {
    const names = generateUsernames({ ...base, min_len: 14, max_len: 8, count: 10 });
    expect(names.length).toBe(10);
    for (const n of names) {
      expect(n.length).toBeGreaterThanOrEqual(8);
      expect(n.length).toBeLessThanOrEqual(14);
    }
  });

  it('caps the count and handles impossible settings without hanging', () => {
    expect(generateUsernames({ ...base, count: 100000, min_len: 3, max_len: 30 }).length).toBeLessThanOrEqual(MAX_USERNAMES);
    expect(generateUsernames({ ...base, count: 5, min_len: 29, max_len: 30 })).toEqual([]);
    expect(generateUsernames({ ...base, count: 0 })).toEqual([]);
  });
});

describe('generatePassword', () => {
  it('has the requested length and allowed characters', () => {
    for (const len of [1, 8, 16, 64]) {
      const p = generatePassword(len);
      expect(p).toHaveLength(len);
      expect(p).toMatch(/^[A-Za-z0-9!@#$%^&*]+$/);
    }
  });

  it('does not repeat', () => {
    const set = new Set(Array.from({ length: 200 }, () => generatePassword(16)));
    expect(set.size).toBe(200);
  });
});
