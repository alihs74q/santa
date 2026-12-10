export interface ParticipantPin {
  participant_name: string;
  access_pin: string;
}

export interface ParticipantStatus {
  participant_name: string;
  is_revealed: boolean;
}

export interface LobbyProgress {
  revealedCount: number;
  totalCount: number;
  percentage: number;
  allRevealed: boolean;
}

export interface BadgeColorSpec {
  bg: string;
  text: string;
  accent: string;
}

const ROOM_WORDS = [
  'JOLLY',
  'TINSEL',
  'SLEIGH',
  'HOLLY',
  'FROSTY',
  'COCOA',
  'ELF',
  'MISTLE',
  'CHIMNEY',
  'JINGLE',
  'SNOW',
  'COOKIE',
];

export const PLAYER_BADGE_PALETTE: readonly BadgeColorSpec[] = [
  { bg: '#F03A47', text: '#FFFFFF', accent: '#FCE3CC' }, // Coral Red
  { bg: '#F4C542', text: '#141414', accent: '#FFF8DC' }, // Mustard Gold
  { bg: '#8BB5FF', text: '#141414', accent: '#EAF2FF' }, // Soft Sky Blue
  { bg: '#FF7A2F', text: '#FFFFFF', accent: '#FFE8D8' }, // Bright Orange
  { bg: '#8C52FF', text: '#FFFFFF', accent: '#EFE5FF' }, // Playful Purple
  { bg: '#38B287', text: '#FFFFFF', accent: '#DEF7EE' }, // Pine Mint
];

/**
 * Normalize a room code for consistent lookup & creation.
 * Trims whitespace, uppercases, and converts internal whitespace runs to hyphens.
 */
export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '-')
    .replace(/[^A-Z0-9_-]/g, '');
}

export function validateRoomCode(raw: string): string | null {
  const code = normalizeRoomCode(raw);
  if (!code) {
    return 'Enter a room code to continue.';
  }
  if (code.length < 3) {
    return 'Room code must be at least 3 characters.';
  }
  if (code.length > 24) {
    return 'Room code must be 24 characters or fewer.';
  }
  return null;
}

/**
 * Generate a punchy, memorable Christmas party room code (e.g. "JOLLY-42").
 */
export function generateRandomRoomCode(rng: () => number = Math.random): string {
  const word = ROOM_WORDS[Math.floor(rng() * ROOM_WORDS.length) % ROOM_WORDS.length];
  const num = Math.floor(rng() * 90) + 10; // 10..99
  return `${word}-${num}`;
}

/**
 * Sanitize raw input into up to 4 numeric digits for a personal PIN.
 */
export function sanitizePin(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 4);
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

/**
 * Parse a single name or bulk pasted list (newline, comma, or semicolon separated)
 * and merge cleanly with existing names, preventing case-insensitive duplicates.
 */
export function parseBulkNames(rawText: string): string[] {
  return rawText
    .split(/[\n,;]+/)
    .map((entry) => entry.trim().replace(/\s+/g, ' '))
    .filter((entry) => entry.length > 0);
}

export function mergeUniqueNames(
  existingNames: string[],
  incomingNames: string[]
): { names: string[]; addedCount: number; duplicateCount: number } {
  const seen = new Set(existingNames.map((n) => n.toLowerCase()));
  const next = [...existingNames];
  let addedCount = 0;
  let duplicateCount = 0;

  for (const raw of incomingNames) {
    const cleaned = raw.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(key);
    next.push(cleaned);
    addedCount += 1;
  }

  return { names: next, addedCount, duplicateCount };
}

export function validateParticipantList(names: string[]): string | null {
  if (names.length < 3) {
    return 'Add at least 3 players so everyone gets a Secret Santa.';
  }
  const seen = new Set<string>();
  for (const name of names) {
    const cleaned = name.trim();
    if (!cleaned) return 'Remove any blank player names.';
    const key = cleaned.toLowerCase();
    if (seen.has(key)) {
      return `Duplicate player name found: "${cleaned}".`;
    }
    seen.add(key);
  }
  return null;
}

/**
 * Compute lobby reveal progress metrics.
 */
export function calculateLobbyProgress(players: ParticipantStatus[]): LobbyProgress {
  const totalCount = players.length;
  const revealedCount = players.filter((p) => p.is_revealed).length;
  const percentage = totalCount > 0 ? Math.round((revealedCount / totalCount) * 100) : 0;
  return {
    revealedCount,
    totalCount,
    percentage,
    allRevealed: totalCount > 0 && revealedCount === totalCount,
  };
}

/**
 * Extract 1-2 crisp uppercase initials for a player's avatar badge.
 */
export function getPlayerInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Deterministic badge color from player name + optional index so the grid stays vibrant.
 */
export function getBadgeColor(name: string, index?: number): BadgeColorSpec {
  if (typeof index === 'number' && index >= 0) {
    return PLAYER_BADGE_PALETTE[index % PLAYER_BADGE_PALETTE.length];
  }
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return PLAYER_BADGE_PALETTE[hash % PLAYER_BADGE_PALETTE.length];
}

/**
 * Build a spoiler-free shareable invite message for a single player.
 */
export function buildPlayerInviteText(roomCode: string, participantName: string, pin: string): string {
  return `Hey ${participantName}! Join our Secret Santa room "${roomCode}" and unlock your gift with PIN: ${pin}`;
}
