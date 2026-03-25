const express = require('express');
const { authenticate } = require('../middleware/auth');
const { flakyMiddleware } = require('../middleware/flaky');
const store = require('../store');

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

// Apply flakiness simulation
router.use(flakyMiddleware);

// GET /api/tasks — list all tasks
router.get('/', (req, res) => {
  const tasks = store.getAllTasks();
  res.json({ tasks, total: tasks.length });
});

// GET /api/tasks/:id — get single task
router.get('/:id', (req, res) => {
  const task = store.getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json({ task });
});

// POST /api/tasks — create task
router.post('/', (req, res) => {
  const { title, description, status } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required and must be a non-empty string' });
  }

  if (title.length > 200) {
    return res.status(400).json({ error: 'Title must be 200 characters or fewer' });
  }

  const validStatuses = ['todo', 'in_progress', 'done'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
    });
  }

  const task = store.createTask({
    title: title.trim(),
    description: description || '',
    status,
    createdBy: req.user.id,
  });

  res.status(201).json({ task });
});

// PUT /api/tasks/:id — update task
router.put('/:id', (req, res) => {
  const existing = store.getTaskById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { title, description, status } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title must be a non-empty string' });
    }
    if (title.length > 200) {
      return res.status(400).json({ error: 'Title must be 200 characters or fewer' });
    }
  }

  const validStatuses = ['todo', 'in_progress', 'done'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
    });
  }

  const updates = {};
  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;

  const task = store.updateTask(req.params.id, updates);
  res.json({ task });
});

// DELETE /api/tasks/:id — delete task
router.delete('/:id', (req, res) => {
  const existing = store.getTaskById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  store.deleteTask(req.params.id);
  res.status(204).send();
});

module.exports = router;
