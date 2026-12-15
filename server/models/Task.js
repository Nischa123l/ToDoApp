const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Task title is required'], trim: true, maxlength: [100, 'Title cannot exceed 100 characters'] },
  description: { type: String, trim: true, default: '' },
  isCompleted: { type: Boolean, default: false },
  dueDate: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Task', taskSchema);
