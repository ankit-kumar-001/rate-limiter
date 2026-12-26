const DEFAULT_MESSAGE = "Too many requests. Please try again later.";

function createErrorResponse(options = {}) {
  const { message, retryAfter = 60 } = options;

  return {
    success: false,
    statusCode: 429,
    message:
      typeof message === "string" && message.trim()
        ? message.trim()
        : DEFAULT_MESSAGE,
    retryAfter:
      retryAfter === null ? null : Number.isFinite(retryAfter) && retryAfter >= 0
        ? Math.ceil(retryAfter)
        : 60,
  };
}

function sendRateLimitError(res, options = {}) {
  const response = createErrorResponse(options);

  // The naive counter has no reset timer.
  if (response.retryAfter !== null) {
    res.setHeader("Retry-After", String(response.retryAfter));
  }

  return res.status(429).json(response);
}

module.exports = {
  createErrorResponse,
  sendRateLimitError,
};
