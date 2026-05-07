import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { rateLimit } from 'express-rate-limit'
import { RedisStore } from 'rate-limit-redis'
import redisClient from './config/redisClient.js'

import bcrypt from 'bcrypt'
import connectDB from './config/db.js'
import User from './models/user.js'
import Problem from './models/problem.js'
import userController from './routes/authRoute.js'
import questionController from './routes/problemRoute.js'
import adminRouter from './routes/adminProblemRoute.js'
import adminRoute from './routes/adminRoute.js'
import submissionRouter from './routes/submissionRoutes.js'
import router from './routes/leaderBoard.js'
import botRouter from './routes/botRoute.js'
import swaggerDocs from './swagger.js';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { startBot } from './bot/botHandler.js';





dotenv.config()

const port = process.env.PORT || 5000
const app = express()

app.use(express.json())
app.use(cors())
swaggerDocs(app);


const server = createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});
app.set('io', io);

// ✅ Submit limiter
const submitLimiter = rateLimit({
  store: new RedisStore({ sendCommand: (...args) => redisClient.sendCommand(args) }),
  windowMs: 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please slow down!' }
})
app.use('/api/code', submitLimiter) // applies only to /api/code

// ✅ Global limiter
const globalLimiter = rateLimit({
  store: new RedisStore({ sendCommand: (...args) => redisClient.sendCommand(args) }),
  windowMs: 60 * 60 * 1000,
  limit: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 1 hour.' }
})
// Apply globalLimiter to /api except /api/code
app.use('/api', (req, res, next) => {
  if (req.path.startsWith('/code')) return next()
  globalLimiter(req, res, next)
})

const seedDatabase = async () => {
  try {
    // Secure admin credentials from environment variables
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    // Create admin only if not already present
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);

      await User.create({
        name: 'Admin',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        solvedCount: 0,
      });

      console.log(`Seeded default admin user: ${adminEmail}`);
    }

    // Seed default problems only if DB is empty
    const problemCount = await Problem.countDocuments();

    if (problemCount === 0) {
      await Problem.insertMany([
        {
          title: 'Sum of Two Numbers',
          description: 'Given two integers, return their sum.',
          difficulty: 'Easy',
          inputFormat: 'Two integers separated by space.',
          outputFormat: 'Single integer representing the sum.',
          sampleTestCases: [
            { input: '2 3', expectedOutput: '5' },
            { input: '10 20', expectedOutput: '30' }
          ],
          hiddenTestCases: [
            { input: '100 200', expectedOutput: '300' },
            { input: '-5 15', expectedOutput: '10' }
          ]
        },
        {
          title: 'Reverse a String',
          description: 'Reverse the provided string and print the result.',
          difficulty: 'Easy',
          inputFormat: 'A single string.',
          outputFormat: 'The reversed string.',
          sampleTestCases: [
            { input: 'hello', expectedOutput: 'olleh' },
            { input: 'CodeJudge', expectedOutput: 'egduJedoC' }
          ],
          hiddenTestCases: [
            { input: 'javascript', expectedOutput: 'tpircsavaj' },
            { input: 'platform', expectedOutput: 'mroftalp' }
          ]
        }
      ]);

      console.log('Seeded default problems');
    }

  } catch (err) {
    console.error('Database seeding failed:', err.message);
  }
};

// ✅ Routes
app.use('/api/auth', userController)
app.use('/api/problems', questionController)
app.use('/api/admin', adminRoute)
app.use('/api/admin/problems', adminRouter)
app.use('/api/code', submissionRouter)
app.use('/api/leaderboard',router)
app.use('/api/bot', botRouter)

// ✅ Test route
app.get('/', (req, res) => {
  res.send('API WORKING')
})

const startServer = async () => {
  await connectDB();
  await seedDatabase();

  server.listen(port, async () => {
    console.log(`Server running on port ${port}`);

    // Start the Discord bot
    if (process.env.DISCORD_BOT_TOKEN) {
  try {
    await startBot();
  } catch (error) {
    console.error('Failed to start bot:', error);
  }
} else {
  console.log('Discord bot disabled');
}
  });
};

startServer();
