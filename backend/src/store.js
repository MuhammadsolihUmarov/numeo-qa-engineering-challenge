const { v4: uuidv4 } = require('uuid');

/**
 * In-memory data store.
 * Provides a simple CRUD interface for "tasks" and a user registry.
 */

const users = [
  { id: '1', username: 'admin', password: 'admin123', role: 'admin' },
  { id: '2', username: 'user', password: 'user123', role: 'user' },
];

let tasks = [
  {
    id: uuidv4(),
    title: 'Set up project',
    description: 'Initialize the repository and install dependencies',
    status: 'done',
    createdBy: '1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    title: 'Write tests',
    description: 'Create comprehensive test suite',
    status: 'in_progress',
    createdBy: '1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const store = {
  // --- Users ---
  findUser(username) {
    return users.find((u) => u.username === username);
  },

  // --- Tasks ---
  getAllTasks() {
    return [...tasks];
  },

  getTaskById(id) {
    return tasks.find((t) => t.id === id) || null;
  },

  createTask({ title, description, status = 'todo', createdBy }) {
    const task = {
      id: uuidv4(),
      title,
      description: description || '',
      status,
      createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    tasks.push(task);
    return task;
  },

  updateTask(id, updates) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;

    tasks[index] = {
      ...tasks[index],
      ...updates,
      id: tasks[index].id,
      createdBy: tasks[index].createdBy,
      createdAt: tasks[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    return tasks[index];
  },

  deleteTask(id) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;
    tasks.splice(index, 1);
    return true;
  },

  // Reset for testing
  reset() {
    tasks = [];
  },
};

module.exports = store;
