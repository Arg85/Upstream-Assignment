import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Task from './models/Task.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/risk_dashboard';

async function run(){
  await mongoose.connect(MONGODB_URI);
  await Task.deleteMany({});
  await Task.insertMany([
    { title: 'API contract sign-off', dueDate: new Date(Date.now()+2*86400000), dependencies: ['FE mock'], status: 'pending' },
    { title: 'Migrations for users', dueDate: new Date(Date.now()+6*86400000), dependencies: [], status: 'in-progress' },
    { title: 'OAuth integration', dueDate: new Date(Date.now()+9*86400000), dependencies: ['Security review','Vendor approval'], status: 'pending' },
    { title: 'Unit test coverage', dueDate: new Date(Date.now()+4*86400000), dependencies: [], status: 'in-progress' },
    { title: 'Prod rollout', dueDate: new Date(Date.now()+1*86400000), dependencies: ['QA signoff','SME approval'], status: 'pending' },
  ]);
  console.log('Seeded sample tasks.');
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
