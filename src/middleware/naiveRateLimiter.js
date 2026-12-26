const requestCounts = {};
const { sendRateLimitError } = require("../utils/errorResponse");
const LIMIT = 5;

function naiveRateLimiter(req, res, next) {
    const ip = req.ip;

    if (!requestCounts[ip]) {
        requestCounts[ip] = 0;
    }

    requestCounts[ip]++;

    console.log(requestCounts);

    if (requestCounts[ip] > LIMIT) {
        return sendRateLimitError(res, {
  message: "Too many requests",
  retryAfter: retryAfterSeconds
});
    }

    next();
}

module.exports = naiveRateLimiter;