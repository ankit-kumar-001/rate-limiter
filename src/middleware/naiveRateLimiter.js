const { MAX_REQUESTS: LIMIT } = require("../config/env");
const requestCounts = {};
const { sendRateLimitError } = require("../utils/errorResponse");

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
            retryAfter: null
        });
    }

    next();
}

module.exports = naiveRateLimiter;
