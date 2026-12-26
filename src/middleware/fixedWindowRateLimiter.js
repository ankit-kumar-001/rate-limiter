const { MAX_REQUESTS, WINDOW_SECONDS: WINDOW_SIZE } = require("../config/env");
const redis = require("../config/redisClient");
const { sendRateLimitError } = require("../utils/errorResponse");

async function fixedWindowRateLimiter(req, res, next) {

    try {

        const ip = req.ip;
        const key = `requests:${ip}`;

        console.log("\n------------------------------");
        console.log(`Request from: ${ip}`);
        console.log(`Redis Key: ${key}`);

        const count = await redis.incr(key);

        console.log(`Current Count: ${count}`);

        if (count === 1) {
            await redis.expire(key, WINDOW_SIZE);
            console.log(`New window started (TTL = ${WINDOW_SIZE} sec)`);
        }

        const ttl = await redis.ttl(key);

        console.log(`Time Remaining: ${ttl} sec`);

        if (count > MAX_REQUESTS) {
            console.log(" Rate Limit Exceeded");
            return sendRateLimitError(res, {
                message: "Too many requests",
                retryAfter: Math.max(1, ttl)
            });
        }
        console.log(" Request Allowed");

        console.log("------------------------------");
        return next();

    } catch (err) {

        console.error("Rate limiter error:", err.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

}

module.exports = fixedWindowRateLimiter;
