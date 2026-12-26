'use strict';

// Preserve the original local development defaults.
const schema = {
  PORT: { type: 'integer', max: 65535, default: 3000 },
  REDIS_HOST: { type: 'text', default: '127.0.0.1' },
  REDIS_PORT: { type: 'integer', max: 65535, default: 6379 },
  MAX_REQUESTS: { type: 'integer', default: 5 },
  WINDOW_SECONDS: { type: 'integer', default: 60, max: 2147483647 },
  BUCKET_CAPACITY: { type: 'integer', default: 5 },
  REFILL_RATE: { type: 'integer', default: 1 },
  REFILL_INTERVAL_MS: { type: 'integer', default: 12000 }
};

function validateEnv(env, rules = schema) {
  const result = {};
  const errors = [];
  for (const [key, rule] of Object.entries(rules)) {
    const raw = env[key] === undefined ? rule.default : env[key];
    if (raw === undefined) {
      errors.push(key + ' is required');
      continue;
    }
    const value = String(raw).trim();
    if (!value) {
      errors.push(key + ' cannot be blank');
      continue;
    }
    if (rule.type === 'integer') {
      const n = Number(value);
      const max = rule.max ?? Number.MAX_SAFE_INTEGER;
      if (!/^[0-9]+$/.test(value) || !Number.isSafeInteger(n) || n < 1 || n > max) {
        errors.push(key + ' must be an integer between 1 and ' + max);
        continue;
      }
      result[key] = n;
    } else {
      result[key] = value;
    }
  }
  if (errors.length) throw new Error('Configuration error: ' + errors.join('; '));
  return Object.freeze(result);
}

module.exports = { validateEnv };
