const mongoose = require('mongoose');
const Task = require('../models/Task');

const allowedFields = ['title', 'description', 'isCompleted', 'dueDate'];
const pickAllowedFields = (body = {}) => Object.fromEntries(allowedFields.filter((key) => Object.prototype.hasOwnProperty.call(body, key)).map((key) => [key, body[key]]));
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === id;
const invalidId = (res) => res.status(400).json({ success: false, error: 'The supplied task ID is not a valid MongoDB ObjectId' });
const missingTask = (res) => res.status(404).json({ success: false, error: 'Task not found' });

exports.createTask = async (req, res) => {
  const data = pickAllowedFields(req.body);
  if (typeof data.title !== 'string' || !data.title.trim()) return res.status(400).json({ success: false, error: 'A non-empty title is required' });
  if (data.isCompleted !== undefined && typeof data.isCompleted !== 'boolean') return res.status(400).json({ success: false, error: 'isCompleted must be true or false' });
  const task = await Task.create(data);
  return res.status(201).json({ success: true, message: 'Task created', data: task });
};

exports.getTasks = async (req, res) => {
  const filter = {};
  if (req.query.completed !== undefined) {
    if (!['true', 'false'].includes(req.query.completed)) return res.status(400).json({ success: false, error: 'completed query must be true or false' });
    filter.isCompleted = req.query.completed === 'true';
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  return res.status(200).json({ success: true, count: tasks.length, data: tasks });
};

exports.getTaskById = async (req, res) => {
  if (!isValidId(req.params.id)) return invalidId(res);
  const task = await Task.findById(req.params.id);
  if (!task) return missingTask(res);
  return res.status(200).json({ success: true, data: task });
};

exports.updateTask = async (req, res) => {
  if (!isValidId(req.params.id)) return invalidId(res);
  const data = pickAllowedFields(req.body);
  if (!Object.keys(data).length) return res.status(400).json({ success: false, error: 'Provide at least one supported field: title, description, isCompleted, or dueDate' });
  if (data.title !== undefined && (typeof data.title !== 'string' || !data.title.trim())) return res.status(400).json({ success: false, error: 'If supplied, title must be a non-empty string' });
  if (data.isCompleted !== undefined && typeof data.isCompleted !== 'boolean') return res.status(400).json({ success: false, error: 'isCompleted must be true or false' });
  const task = await Task.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!task) return missingTask(res);
  return res.status(200).json({ success: true, message: 'Task updated', data: task });
};

exports.deleteTask = async (req, res) => {
  if (!isValidId(req.params.id)) return invalidId(res);
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return missingTask(res);
  return res.status(204).send();
};
