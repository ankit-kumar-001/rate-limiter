const Redis = require("ioredis");

const { REDIS_HOST, REDIS_PORT } = require("./env");
const redis = new Redis({ host: REDIS_HOST, port: REDIS_PORT });

redis.on("connect", () => {
    console.log("Connected to Redis");
});

redis.on("error", (err) => {
    console.error("Redis Connection Error:", err.message);
});

module.exports = redis;
