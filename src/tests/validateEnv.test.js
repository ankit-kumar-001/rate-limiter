const test = require('node:test');
const assert = require('node:assert/strict');
const { validateEnv } = require('../config/validateEnv');

test('uses defaults for omitted optional fields', () => {
  const config = validateEnv({});
  assert.equal(config.PORT, 3000);
  assert.equal(config.REDIS_PORT, 6379);
});
test('normalizes values and accepts port boundaries', () => {
  const config = validateEnv({ PORT: '1', REDIS_PORT: '65535', REDIS_HOST: ' localhost ' });
  assert.equal(config.PORT, 1);
  assert.equal(config.REDIS_PORT, 65535);
  assert.equal(config.REDIS_HOST, 'localhost');
});
for (const key of ['PORT','REDIS_PORT','MAX_REQUESTS','WINDOW_SECONDS','BUCKET_CAPACITY','REFILL_RATE','REFILL_INTERVAL_MS']) {
  test(key + ' rejects invalid integers', () => {
    for (const value of [' ', '0', '-1', '2.5', '20px', '1e3', '9007199254740992']) {
      assert.throws(() => validateEnv({ [key]: value }), new RegExp(key));
    }
  });
}
test('reports both oversized ports', () => {
  assert.throws(() => validateEnv({ PORT: '65536', REDIS_PORT: '70000' }), /PORT.*REDIS_PORT/);
});
test('rejects missing required values when no default exists', () => {
  assert.throws(() => validateEnv({}, { REDIS_HOST: { type: 'text' } }), /REDIS_HOST is required/);
});
test('rejects blank hosts', () => {
  assert.throws(() => validateEnv({ REDIS_HOST: '   ' }), /REDIS_HOST/);
});
test('does not leak invalid values', () => {
  assert.throws(() => validateEnv({ PORT: 'secret-example' }), e =>
    e.message.includes('PORT') && !e.message.includes('secret-example'));
});

test('invalid port stops the actual server before it listens', () => {
  const { spawnSync } = require('node:child_process');
  const run = spawnSync(process.execPath, [require.resolve('../server')], {
    env: { ...process.env, PORT: '70000' }, encoding: 'utf8', timeout: 5000
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /PORT must be an integer/);
  assert.doesNotMatch(run.stdout, /Server is running/);
});
