import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import tasksRouter from './routes/tasks.js';

dotenv.config();

const app = express();
app.use(express.json());

// CORS
const origins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(cors({
  origin: function(origin, callback){
    if (!origin || origins.length === 0) return callback(null, true);
    if (origins.includes(origin)) return callback(null, true);
    return callback(new Error('CORS not allowed'), false);
  },
  credentials: true
}));

// Mongo
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/risk_dashboard';
mongoose.connect(MONGODB_URI).then(() => {
  console.log('Mongo connected');
}).catch(err => {
  console.error('Mongo connection error', err);
  process.exit(1);
});

app.get('/api/health', (req,res)=> res.json({ ok: true }));

app.use('/api/tasks', tasksRouter);

// Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
