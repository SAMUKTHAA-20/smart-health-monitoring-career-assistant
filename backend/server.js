import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

import { createServer } from 'http';
import { Server } from 'socket.io';
import healthRoutes from './routes/healthRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Adjust for production
    methods: ['GET', 'POST', 'PUT']
  }
});

const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Attach Socket.io to request for routes to use
app.use((req, res, next) => {
  req.io = io;
  next();
});

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/health_assistant');
    console.log('✅ MongoDB connected to health_assistant');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // Exit process with failure if DB is crucial
  }
};
connectDB();

// Socket.io basic connection log with rooms
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  // Custom event to join private user room
  socket.on('joinPersonalRoom', (userId) => {
    socket.join(userId);
    console.log(`User ${socket.id} joined personal room: ${userId}`);
  });

  socket.on('disconnect', () => console.log('User disconnected:', socket.id));
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
  res.send('Health Assistant API is running with Socket.io...');
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
