import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: { type: Date, required: true },
  dependencies: { type: [String], default: [] },
  status: { type: String, enum: ['pending', 'in-progress', 'done'], default: 'pending' },
  riskScore: { type: Number, default: 0 },
  riskRationale: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
