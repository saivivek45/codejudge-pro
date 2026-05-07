import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const redisUrl = process.env.REDIS_URL || null;

let redisClient = null;

if (redisUrl) {
  redisClient = createClient({ url: redisUrl });

  redisClient.on('error', (err) => {
    console.error('❌ Redis Error:', err.message);
  });

  redisClient.connect()
    .then(() => {
      console.log('✅ Redis connected successfully');
    })
    .catch((err) => {
      console.error('❌ Failed to connect to Redis:', err.message);
    });
} else {
  console.log('⚠️ REDIS_URL not found. Running without Redis.');
}

export default redisClient;