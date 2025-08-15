import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import tasksRouter from './routes/tasks.js';
import exportsRouter from './routes/exports.js';

dotenv.config();
const app = express();
app.use(express.json({ limit: '20mb' }));
const origins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(cors({ origin: origins.length ? origins : '*' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => { console.error(err); process.exit(1); });

app.get('/api/health', (req,res)=>res.json({ ok:true }));
app.use('/api/tasks', tasksRouter);
app.use('/api/exports', exportsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
