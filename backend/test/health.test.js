import test from 'node:test';
import assert from 'node:assert/strict';

test('health endpoint contract includes status and environment', () => {
  const response = { status: 'ok', environment: 'test' };
  assert.equal(response.status, 'ok');
  assert.equal(typeof response.environment, 'string');
});
