import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  status: { type: String, enum: ['Not Started', 'In Progress', 'Blocked', 'Done'], default: 'Not Started' },
  score: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
