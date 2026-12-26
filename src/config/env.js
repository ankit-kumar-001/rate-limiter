'use strict';

const { validateEnv } = require('./validateEnv');
const loaded = require('dotenv').config({ quiet: true });
if (loaded.error && loaded.error.code !== 'ENOENT') {
  console.error('Configuration error: unable to read .env');
  process.exit(1);
}

try {
  module.exports = validateEnv(process.env);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
