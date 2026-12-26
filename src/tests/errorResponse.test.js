const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createErrorResponse,
  sendRateLimitError,
} = require("../src/utils/errorResponse");

test("Returns default error response", () => {
  const result = createErrorResponse();

  assert.equal(result.success, false);
  assert.equal(result.statusCode, 429);
  assert.equal(result.retryAfter, 60);
  assert.equal(
    result.message,
    "Too many requests. Please try again later."
  );
});

test("Supports custom error messages", () => {
  const result = createErrorResponse({
    message: "Limit exceeded",
  });

  assert.equal(result.message, "Limit exceeded");
});

test("Supports custom retry duration", () => {
  const result = createErrorResponse({
    retryAfter: 30,
  });

  assert.equal(result.retryAfter, 30);
});

test("Handles invalid retry duration", () => {
  const result = createErrorResponse({
    retryAfter: -10,
  });

  assert.equal(result.retryAfter, 60);
});

test("Rounds fractional retry duration upwards", () => {
  const result = createErrorResponse({
    retryAfter: 10.2,
  });

  assert.equal(result.retryAfter, 11);
});

test("Sets HTTP status and Retry-After header", () => {
  const res = {
    headers: {},

    setHeader(key, value) {
      this.headers[key] = value;
    },

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(data) {
      this.body = data;
      return this;
    },
  };

  sendRateLimitError(res, {
    message: "Too many requests",
    retryAfter: 30,
  });

  assert.equal(res.statusCode, 429);
  assert.equal(res.headers["Retry-After"], "30");
  assert.equal(res.body.retryAfter, 30);
});