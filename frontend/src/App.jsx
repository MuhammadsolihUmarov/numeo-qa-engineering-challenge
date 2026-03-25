import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import LoginForm from './components/LoginForm';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getTasks();
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    if (user) fetchTasks();
  }, [user, fetchTasks]);

  const handleLogin = async (username, password) => {
    const data = await api.login(username, password);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTasks([]);
  };

  const handleCreateTask = async (taskData) => {
    await api.createTask(taskData);
    setShowForm(false);
    await fetchTasks();
  };

  const handleUpdateTask = async (id, updates) => {
    await api.updateTask(id, updates);
    setEditingTask(null);
    await fetchTasks();
  };

  const handleDeleteTask = async (id) => {
    await api.deleteTask(id);
    await fetchTasks();
  };

  if (!user) {
    return (
      <div className="app">
        <LoginForm onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Task Manager</h1>
        <div>
          <span data-testid="user-info">Logged in as {user.username}</span>{' '}
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} data-testid="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {error && <div className="error-message" data-testid="error-message">{error}</div>}

      <div style={{ marginBottom: 16 }}>
        <button
          className="btn btn-primary"
          onClick={() => { setShowForm(!showForm); setEditingTask(null); }}
          data-testid="add-task-btn"
        >
          {showForm ? 'Cancel' : 'Add Task'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={fetchTasks}
          style={{ marginLeft: 8 }}
          data-testid="refresh-btn"
        >
          Refresh
        </button>
      </div>

      {(showForm || editingTask) && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask
            ? (data) => handleUpdateTask(editingTask.id, data)
            : handleCreateTask}
          onCancel={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}

      {loading ? (
        <div className="loading" data-testid="loading">Loading tasks...</div>
      ) : (
        <TaskList
          tasks={tasks}
          onEdit={setEditingTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
