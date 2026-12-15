const router = require('express').Router();
const asyncHandler = require('../middleware/asyncHandler');
const taskController = require('../controllers/taskController');

// Collection routes: create a task and retrieve the task list.
router.route('/').post(asyncHandler(taskController.createTask)).get(asyncHandler(taskController.getTasks));
// Individual resource routes: retrieve, update, or remove one task by ID.
router.route('/:id')
  .get(asyncHandler(taskController.getTaskById))
  .put(asyncHandler(taskController.updateTask))
  .patch(asyncHandler(taskController.updateTask))
  .delete(asyncHandler(taskController.deleteTask));
module.exports = router;
