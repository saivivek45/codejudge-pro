import { createClient } from 'redis'
import dotenv from 'dotenv'
dotenv.config()

const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';

// Create the client
const redisClient = createClient({ url: redisUrl })

// Attach error listener
redisClient.on('error', (err) => {
  console.error('❌ Redis Error:', err)
})

redisClient.connect().catch((err) => {
  console.error('Failed to connect to Redis:', err.message)
})

export default redisClient
