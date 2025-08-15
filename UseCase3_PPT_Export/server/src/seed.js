import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Task from './models/Task.js';

dotenv.config();
await mongoose.connect(process.env.MONGODB_URI);
await Task.deleteMany({});
await Task.insertMany([
  { title: 'Task A', status: 'Not Started', score: 30 },
  { title: 'Task B', status: 'In Progress', score: 70 },
  { title: 'Task C', status: 'Blocked', score: 90 },
  { title: 'Task D', status: 'Done', score: 50 },
  { title: 'Task E', status: 'Not Started', score: 60 },
  { title: 'Task F', status: 'In Progress', score: 40 }
]);
console.log('Seeded tasks');
process.exit(0);
