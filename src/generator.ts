import { GeneratorSettings } from './types';

const ADJECTIVES = [
  "Silent", "Golden", "Velvet", "Crystal", "Misty", "Lunar", "Silver",
  "Midnight", "Frozen", "Cosmic", "Stormy", "Neon", "Autumn", "Mystic",
  "Shadow", "Ember", "Crimson", "Azure", "Vivid", "Rapid", "Noble",
  "Swift", "Brave", "Dark", "Wild", "Fierce", "Gentle", "Bold"
];

const NOUNS = [
  "Raven", "Voyager", "Shadow", "Hunter", "Horizon", "Traveler", "Falcon",
  "Bloom", "Legend", "Wanderer", "Willow", "Explorer", "Phoenix", "Harbor",
  "Knight", "Dragon", "Titan", "Sage", "Pilot", "Rogue", "Viper",
  "Wolf", "Hawk", "Storm", "Blaze", "Frost", "Echo", "Spark"
];

const SHORT_PARTS = [
  "Vel", "Nor", "Kav", "Miv", "Zen", "Ari", "Lun", "Riv", "Sol", "Nex",
  "Dax", "Fyn", "Gor", "Hex", "Jax", "Kyr", "Lyn", "Myx", "Pax", "Qor"
];

const NATURAL_PREFIXES = ["Sunny", "Cozy", "Little", "Happy", "Winter", "Blue", "Misty"];
const GAMING_PREFIXES = ["Shadow", "Pixel", "Mystic", "Storm", "Neon", "Frost", "Thunder"];

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const MAX_USERNAMES = 500;

export function generateUsernames(settings: GeneratorSettings): string[] {
  const { style, numbers, separator } = settings;
  const count = Math.min(Math.max(Math.floor(settings.count) || 0, 0), MAX_USERNAMES);
  // Accept min/max typed in the wrong order instead of silently returning nothing.
  const min_len = Math.min(settings.min_len, settings.max_len);
  const max_len = Math.max(settings.min_len, settings.max_len);
  const results: string[] = [];
  const seen = new Set<string>();
  const separatorMap: Record<string, string> = { "None": "", "Underscore": "_", "Dot": "." };
  const sep = separatorMap[separator] || "";
  let attempts = 0;

  while (results.length < count && attempts < count * 300) {
    attempts++;
    let name = "";

    if (style === "Short") {
      name = randomChoice(SHORT_PARTS) + randomChoice(SHORT_PARTS);
      if (Math.random() < 0.35) {
        name += randomChoice(["a", "o", "en"]);
      }
    } else if (style === "Natural") {
      name = randomChoice(NATURAL_PREFIXES) + randomChoice(NOUNS);
    } else if (style === "Gaming") {
      name = randomChoice(GAMING_PREFIXES) + randomChoice(NOUNS);
    } else {
      // Mixed
      name = randomChoice(ADJECTIVES) + randomChoice(NOUNS);
    }

    // Add numbers
    if (numbers === "Optional" && Math.random() < 0.22) {
      name += String(Math.floor(Math.random() * 98) + 2);
    } else if (numbers === "Always") {
      name += String(Math.floor(Math.random() * 90) + 10);
    }

    // Add separator
    if (sep && Math.random() < 0.15 && name.length > 6) {
      const pos = Math.floor(Math.random() * (name.length - 6)) + 3;
      name = name.slice(0, pos) + sep + name.slice(pos);
    }

    // Validate length
    if (name.length < min_len || name.length > max_len) continue;

    // Validate characters
    if (!/^[A-Za-z0-9_.]+$/.test(name)) continue;

    // Check uniqueness
    if (seen.has(name.toLowerCase())) continue;

    seen.add(name.toLowerCase());
    results.push(name);
  }

  return results;
}

const PASSWORD_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

/** Cryptographically random password (Math.random is predictable and not fit for passwords). */
export function generatePassword(length: number = 16): string {
  const n = PASSWORD_CHARS.length;
  // Rejection sampling keeps every character equally likely.
  const limit = 256 - (256 % n);
  let password = '';
  const buf = new Uint8Array(length * 2);
  while (password.length < length) {
    crypto.getRandomValues(buf);
    for (const b of buf) {
      if (b < limit) password += PASSWORD_CHARS[b % n];
      if (password.length === length) break;
    }
  }
  return password;
}
