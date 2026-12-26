const test = require('node:test');
const assert = require('node:assert/strict');

// Test files run in separate processes. Use deterministic settings and no network.
Object.assign(process.env, {
  PORT: '3000', REDIS_HOST: 'localhost', REDIS_PORT: '6379',
  MAX_REQUESTS: '1', WINDOW_SECONDS: '20', BUCKET_CAPACITY: '1',
  REFILL_INTERVAL_MS: '30000', REFILL_RATE: '1'
});
const now = Date.now();
Date.now = () => now; // Freeze time in this isolated test process.
const id = require.resolve('../config/redisClient');
require.cache[id] = { id, filename: id, loaded: true, exports: {
  incr: async () => 2, ttl: async () => 10,
  zremrangebyscore: async () => 0, zcard: async () => 1,
  zrange: async () => ['request', String(Date.now() - 5500)],
  hgetall: async () => ({ tokens: '0', lastRefill: String(Date.now()) })
} };

for (const [name, seconds] of [
  ['naive', null], ['fixedWindow', 10], ['slidingWindow', 15], ['tokenBucket', 30]
]) {
  test(name + ' returns 429 and the correct retry delay', async () => {
    const middleware = require('../middleware/' + name + 'RateLimiter');
    const res = {
      headers: {},
      setHeader(key, value) { this.headers[key] = value; },
      status(code) { this.code = code; return this; },
      json(body) { this.body = body; }
    };
    const req = { ip: '127.0.0.1' };
    if (name === 'naive') await middleware(req, res, () => {});
    await middleware(req, res, () => assert.fail('Unexpected allowed request'));
    assert.equal(res.code, 429);
    assert.equal(res.body.retryAfter, seconds);
    assert.equal(res.headers['Retry-After'], seconds === null ? undefined : String(seconds));
  });
}
