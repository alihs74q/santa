import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeRoomCode,
  validateRoomCode,
  generateRandomRoomCode,
  sanitizePin,
  isValidPin,
  parseBulkNames,
  mergeUniqueNames,
  validateParticipantList,
  calculateLobbyProgress,
  getPlayerInitials,
  getBadgeColor,
  buildPlayerInviteText,
} from './gameLogic';

test('normalizeRoomCode uppercases, trims, and normalizes separators', () => {
  assert.equal(normalizeRoomCode('  north pole 26  '), 'NORTH-POLE-26');
  assert.equal(normalizeRoomCode('elf!@#42'), 'ELF42');
  assert.equal(normalizeRoomCode('jolly_crew'), 'JOLLY_CREW');
});

test('validateRoomCode catches empty, too short, and valid codes', () => {
  assert.ok(validateRoomCode('   '));
  assert.ok(validateRoomCode('AB'));
  assert.equal(validateRoomCode('JOLLY-42'), null);
});

test('generateRandomRoomCode produces deterministic WORD-NN format with custom rng', () => {
  const code = generateRandomRoomCode(() => 0);
  assert.match(code, /^[A-Z]+-\d{2}$/);
  assert.equal(code, 'JOLLY-10');
});

test('PIN helpers enforce 4 numeric digits', () => {
  assert.equal(sanitizePin('a1b2c3d4e5'), '1234');
  assert.equal(isValidPin('0429'), true);
  assert.equal(isValidPin('123'), false);
  assert.equal(isValidPin('123a'), false);
});

test('parseBulkNames and mergeUniqueNames handle flexible pasted group lists', () => {
  const parsed = parseBulkNames('Maya, Liam\nNoah;  Sofia  \n\nEthan, maya');
  assert.deepEqual(parsed, ['Maya', 'Liam', 'Noah', 'Sofia', 'Ethan', 'maya']);

  const merged = mergeUniqueNames(['Maya'], parsed);
  assert.deepEqual(merged.names, ['Maya', 'Liam', 'Noah', 'Sofia', 'Ethan']);
  assert.equal(merged.addedCount, 4);
  assert.equal(merged.duplicateCount, 2);
});

test('validateParticipantList requires at least 3 unique non-empty names', () => {
  assert.ok(validateParticipantList(['Alex', 'Sam']));
  assert.ok(validateParticipantList(['Alex', 'Sam', 'alex']));
  assert.equal(validateParticipantList(['Alex', 'Sam', 'Jordan']), null);
});

test('calculateLobbyProgress computes counts and percentage for any group size', () => {
  const empty = calculateLobbyProgress([]);
  assert.deepEqual(empty, {
    revealedCount: 0,
    totalCount: 0,
    percentage: 0,
    allRevealed: false,
  });

  const mid = calculateLobbyProgress([
    { participant_name: 'A', is_revealed: true },
    { participant_name: 'B', is_revealed: false },
    { participant_name: 'C', is_revealed: true },
    { participant_name: 'D', is_revealed: false },
  ]);
  assert.deepEqual(mid, {
    revealedCount: 2,
    totalCount: 4,
    percentage: 50,
    allRevealed: false,
  });

  const done = calculateLobbyProgress([
    { participant_name: 'A', is_revealed: true },
    { participant_name: 'B', is_revealed: true },
  ]);
  assert.equal(done.allRevealed, true);
  assert.equal(done.percentage, 100);
});

test('getPlayerInitials, getBadgeColor, and invite text work cleanly', () => {
  assert.equal(getPlayerInitials('Clara Oswald'), 'CO');
  assert.equal(getPlayerInitials('Zoe'), 'ZO');
  assert.ok(getBadgeColor('Clara', 0).bg.startsWith('#'));

  const invite = buildPlayerInviteText('JOLLY-42', 'Clara', '7391');
  assert.ok(invite.includes('Clara'));
  assert.ok(invite.includes('JOLLY-42'));
  assert.ok(invite.includes('7391'));
});
