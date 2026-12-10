import { supabase, isSupabasePlaceholder } from '../supabaseClient';
import {
  normalizeRoomCode,
  type ParticipantPin,
  type ParticipantStatus,
} from '../utils/gameLogic';

export interface RpcExecutor {
  rpc: (
    fn: string,
    params?: Record<string, unknown>
  ) => PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null }>;
}

function formatSupabaseError(err: unknown, fallbackMessage: string): Error {
  const rawMessage =
    typeof err === 'object' && err !== null && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
      ? (err as { message: string }).message
      : err instanceof Error
        ? err.message
        : '';

  if (
    isSupabasePlaceholder() &&
    (!rawMessage || /failed to fetch|fetch|network|enotfound|load failed/i.test(rawMessage))
  ) {
    return new Error(
      'Supabase is not connected yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect your live database.'
    );
  }

  if (/invalid pin|wrong pin|incorrect pin/i.test(rawMessage)) {
    return new Error('Wrong PIN! Double-check your 4-digit PIN and try again.');
  }
  if (/already revealed|already locked|already claimed/i.test(rawMessage)) {
    return new Error('This player has already revealed and locked their Secret Santa.');
  }
  if (/not found|no session|does not exist/i.test(rawMessage)) {
    return new Error('Room not found. Double-check the Room Code and try again.');
  }
  if (/duplicate|already exists|unique/i.test(rawMessage)) {
    return new Error('That Room Code is already taken. Try another code or click Random.');
  }

  return new Error(rawMessage || fallbackMessage);
}

/**
 * Parse the return value of `reveal_secret_santa` robustly whether Supabase
 * returns a raw scalar string, a single-row object, or a single-item array.
 */
export function extractRevealedName(data: unknown): string {
  if (typeof data === 'string' && data.trim().length > 0) {
    return data.trim();
  }
  if (Array.isArray(data) && data.length > 0) {
    return extractRevealedName(data[0]);
  }
  if (typeof data === 'object' && data !== null) {
    const record = data as Record<string, unknown>;
    const candidateKeys = [
      'reveal_secret_santa',
      'recipient_name',
      'assigned_name',
      'target_name',
      'secret_santa',
      'match_name',
      'name',
    ];
    for (const key of candidateKeys) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
    const firstString = Object.values(record).find(
      (val): val is string => typeof val === 'string' && val.trim().length > 0
    );
    if (firstString) return firstString.trim();
  }
  throw new Error('Could not read your Secret Santa match. Please try again.');
}

/**
 * RPC 1: create_secret_santa_session(p_session_code, p_names)
 * Returns `{ participant_name, access_pin }[]` (strictly blind — zero pairings returned).
 */
export async function createSecretSantaSession(
  sessionCode: string,
  names: string[],
  client: RpcExecutor = supabase
): Promise<ParticipantPin[]> {
  const normalizedCode = normalizeRoomCode(sessionCode);
  const cleanedNames = names.map((n) => n.trim()).filter(Boolean);

  try {
    const { data, error } = await client.rpc('create_secret_santa_session', {
      p_session_code: normalizedCode,
      p_names: cleanedNames,
    });

    if (error) {
      throw formatSupabaseError(error, 'Could not create this Secret Santa room.');
    }

    if (!Array.isArray(data)) {
      throw new Error('Unexpected response when creating the room.');
    }

    return data.map((row) => {
      const item = row as Record<string, unknown>;
      return {
        participant_name: String(item.participant_name ?? ''),
        access_pin: String(item.access_pin ?? ''),
      };
    });
  } catch (err) {
    throw formatSupabaseError(err, 'Could not create this Secret Santa room.');
  }
}

/**
 * RPC 2: get_session_status(p_session_code)
 * Returns `{ participant_name, is_revealed }[]`.
 */
export async function getSessionStatus(
  sessionCode: string,
  client: RpcExecutor = supabase
): Promise<ParticipantStatus[]> {
  const normalizedCode = normalizeRoomCode(sessionCode);

  try {
    const { data, error } = await client.rpc('get_session_status', {
      p_session_code: normalizedCode,
    });

    if (error) {
      throw formatSupabaseError(error, 'Could not load lobby status.');
    }

    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`Room "${normalizedCode}" was not found. Double-check the code.`);
    }

    return data.map((row) => {
      const item = row as Record<string, unknown>;
      return {
        participant_name: String(item.participant_name ?? ''),
        is_revealed: Boolean(item.is_revealed),
      };
    });
  } catch (err) {
    throw formatSupabaseError(err, 'Could not load lobby status.');
  }
}

/**
 * RPC 3: reveal_secret_santa(p_session_code, p_name, p_pin)
 * Returns the assigned Secret Santa name string and permanently locks that player.
 */
export async function revealSecretSanta(
  sessionCode: string,
  playerName: string,
  pin: string,
  client: RpcExecutor = supabase
): Promise<string> {
  const normalizedCode = normalizeRoomCode(sessionCode);

  try {
    const { data, error } = await client.rpc('reveal_secret_santa', {
      p_session_code: normalizedCode,
      p_name: playerName.trim(),
      p_pin: pin.trim(),
    });

    if (error) {
      throw formatSupabaseError(error, 'Could not reveal your Secret Santa.');
    }

    return extractRevealedName(data);
  } catch (err) {
    throw formatSupabaseError(err, 'Could not reveal your Secret Santa.');
  }
}
