import { createClient } from 'redis';

export const redisClient = createClient({
  username: `${process.env.REDIS_DB_USERNAME}`,
  password: `${process.env.REDIS_DB_PASSWORD}`,
  socket: {
    host: 'touch-head-corn-93242.db.redis.io',
    port: 18110,
  },
});
