import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSecretSantaSession,
  getSessionStatus,
  revealSecretSanta,
  extractRevealedName,
  type RpcExecutor,
} from './santaApi';

test('createSecretSantaSession calls create_secret_santa_session with exact parameter names', async () => {
  const calls: Array<{ fn: string; params?: Record<string, unknown> }> = [];
  const mockClient: RpcExecutor = {
    async rpc(fn, params) {
      calls.push({ fn, params });
      return {
        data: [
          { participant_name: 'Maya', access_pin: '1042' },
          { participant_name: 'Liam', access_pin: '8831' },
          { participant_name: 'Noah', access_pin: '5519' },
        ],
        error: null,
      };
    },
  };

  const result = await createSecretSantaSession('  snow 26 ', ['Maya', 'Liam', 'Noah'], mockClient);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].fn, 'create_secret_santa_session');
  assert.deepEqual(calls[0].params, {
    p_session_code: 'SNOW-26',
    p_names: ['Maya', 'Liam', 'Noah'],
  });
  assert.equal(result.length, 3);
  assert.equal(result[0].access_pin, '1042');
});

test('getSessionStatus calls get_session_status and maps participant reveal status', async () => {
  const mockClient: RpcExecutor = {
    async rpc(fn, params) {
      assert.equal(fn, 'get_session_status');
      assert.deepEqual(params, { p_session_code: 'JOLLY-99' });
      return {
        data: [
          { participant_name: 'Maya', is_revealed: true },
          { participant_name: 'Liam', is_revealed: false },
        ],
        error: null,
      };
    },
  };

  const status = await getSessionStatus('jolly-99', mockClient);
  assert.deepEqual(status, [
    { participant_name: 'Maya', is_revealed: true },
    { participant_name: 'Liam', is_revealed: false },
  ]);
});

test('revealSecretSanta calls reveal_secret_santa and returns assigned name string', async () => {
  const mockClient: RpcExecutor = {
    async rpc(fn, params) {
      assert.equal(fn, 'reveal_secret_santa');
      assert.deepEqual(params, {
        p_session_code: 'JOLLY-99',
        p_name: 'Liam',
        p_pin: '8831',
      });
      return { data: 'Sofia', error: null };
    },
  };

  const match = await revealSecretSanta('jolly-99', 'Liam', '8831', mockClient);
  assert.equal(match, 'Sofia');
});

test('extractRevealedName handles scalar string, object, and array shapes', () => {
  assert.equal(extractRevealedName('Sofia'), 'Sofia');
  assert.equal(extractRevealedName({ reveal_secret_santa: 'Ethan' }), 'Ethan');
  assert.equal(extractRevealedName([{ recipient_name: 'Noah' }]), 'Noah');
});

test('revealSecretSanta translates wrong PIN errors cleanly', async () => {
  const mockClient: RpcExecutor = {
    async rpc() {
      return { data: null, error: { message: 'Invalid PIN provided' } };
    },
  };

  await assert.rejects(
    () => revealSecretSanta('JOLLY-99', 'Liam', '0000', mockClient),
    /Wrong PIN/
  );
});
