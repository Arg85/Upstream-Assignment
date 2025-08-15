import express from 'express';
import Task from '../models/Task.js';
import calculateRisk from '../utils/riskCalculator.js';
import generateRationale from '../utils/aiRationale.js';

const router = express.Router();

// List tasks (recompute risk each fetch)
router.get('/', async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  const recomputed = await Promise.all(tasks.map(async t => {
    const obj = t.toObject();
    obj.riskScore = calculateRisk(obj);
    obj.riskRationale = await generateRationale(obj);
    return obj;
  }));
  res.json(recomputed);
});

// Create task
router.post('/', async (req, res) => {
  const task = new Task(req.body);
  task.riskScore = calculateRisk(task);
  task.riskRationale = await generateRationale(task);
  await task.save();
  res.status(201).json(task);
});

// Update task
router.patch('/:id', async (req, res) => {
  const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ error: 'Not found' });
  updated.riskScore = calculateRisk(updated);
  updated.riskRationale = await generateRationale(updated);
  await updated.save();
  res.json(updated);
});

// Delete task
router.delete('/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

export default router;
