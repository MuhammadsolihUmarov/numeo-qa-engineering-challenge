import { test, expect } from '@playwright/test';
import { ApiClient } from '../helpers/api-client.js';

test.describe('Tasks API', () => {
  test.describe.configure({ mode: 'serial' });
  let api;

  test.beforeEach(async ({ request }) => {
    api = new ApiClient(request);
    await api.resetStore();
    await api.login();
  });

  test.describe('GET /api/tasks', () => {
    test('should return empty list after reset', async () => {
      const res = await api.getTasks();
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.tasks).toEqual([]);
      expect(body.total).toBe(0);
    });

    test('should return created tasks', async () => {
      await api.createTask({ title: 'Task A' });
      await api.createTask({ title: 'Task B' });

      const res = await api.getTasks();
      const body = await res.json();
      expect(body.tasks).toHaveLength(2);
      expect(body.total).toBe(2);
    });
  });

  test.describe('POST /api/tasks', () => {
    test('should create a task with all fields', async () => {
      const res = await api.createTask({
        title: 'New Task',
        description: 'A test task',
        status: 'in_progress',
      });

      expect(res.status()).toBe(201);
      const body = await res.json();
      expect(body.task).toMatchObject({
        title: 'New Task',
        description: 'A test task',
        status: 'in_progress',
      });
      expect(body.task).toHaveProperty('id');
      expect(body.task).toHaveProperty('createdAt');
      expect(body.task).toHaveProperty('updatedAt');
    });

    test('should create a task with only title', async () => {
      const res = await api.createTask({ title: 'Minimal Task' });

      expect(res.status()).toBe(201);
      const body = await res.json();
      expect(body.task.title).toBe('Minimal Task');
      expect(body.task.status).toBe('todo');
      expect(body.task.description).toBe('');
    });

    test('should trim whitespace from title', async () => {
      const res = await api.createTask({ title: '  Trimmed Title  ' });
      const body = await res.json();
      expect(body.task.title).toBe('Trimmed Title');
    });

    test('should reject empty title', async ({ request }) => {
      const res = await request.post('/api/tasks', {
        headers: api.headers(),
        data: { title: '' },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('Title');
    });

    test('should reject missing title', async ({ request }) => {
      const res = await request.post('/api/tasks', {
        headers: api.headers(),
        data: { description: 'no title' },
      });

      expect(res.status()).toBe(400);
    });

    test('should reject title over 200 characters', async ({ request }) => {
      const res = await request.post('/api/tasks', {
        headers: api.headers(),
        data: { title: 'x'.repeat(201) },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('200');
    });

    test('should reject invalid status', async ({ request }) => {
      const res = await request.post('/api/tasks', {
        headers: api.headers(),
        data: { title: 'Task', status: 'invalid' },
      });

      expect(res.status()).toBe(400);
      const body = await res.json();
      expect(body.error).toContain('Invalid status');
    });
  });

  test.describe('GET /api/tasks/:id', () => {
    test('should return a specific task', async () => {
      const createRes = await api.createTask({ title: 'Findable Task' });
      const { task } = await createRes.json();

      const res = await api.getTask(task.id);
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.task.title).toBe('Findable Task');
    });

    test('should return 404 for non-existent task', async () => {
      const res = await api.getTask('non-existent-id');
      expect(res.status()).toBe(404);

      const body = await res.json();
      expect(body.error).toBe('Task not found');
    });
  });

  test.describe('PUT /api/tasks/:id', () => {
    test('should update task title', async () => {
      const createRes = await api.createTask({ title: 'Original' });
      const { task } = await createRes.json();

      const res = await api.updateTask(task.id, { title: 'Updated' });
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.task.title).toBe('Updated');
      expect(body.task.updatedAt).not.toBe(task.updatedAt);
    });

    test('should update task status', async () => {
      const createRes = await api.createTask({ title: 'Status Test' });
      const { task } = await createRes.json();

      const res = await api.updateTask(task.id, { status: 'done' });
      const body = await res.json();
      expect(body.task.status).toBe('done');
    });

    test('should preserve unchanged fields', async () => {
      const createRes = await api.createTask({
        title: 'Keep Me',
        description: 'Original Desc',
      });
      const { task } = await createRes.json();

      const res = await api.updateTask(task.id, { status: 'done' });
      const body = await res.json();
      expect(body.task.title).toBe('Keep Me');
      expect(body.task.description).toBe('Original Desc');
    });

    test('should return 404 for non-existent task', async () => {
      const res = await api.updateTask('fake-id', { title: 'Nope' });
      expect(res.status()).toBe(404);
    });

    test('should reject empty title on update', async ({ request }) => {
      const createRes = await api.createTask({ title: 'To Update' });
      const { task } = await createRes.json();

      const res = await request.put(`/api/tasks/${task.id}`, {
        headers: api.headers(),
        data: { title: '' },
      });

      expect(res.status()).toBe(400);
    });
  });

  test.describe('DELETE /api/tasks/:id', () => {
    test('should delete an existing task', async () => {
      const createRes = await api.createTask({ title: 'Delete Me' });
      const { task } = await createRes.json();

      const res = await api.deleteTask(task.id);
      expect(res.status()).toBe(204);

      // Verify it's gone
      const getRes = await api.getTask(task.id);
      expect(getRes.status()).toBe(404);
    });

    test('should return 404 when deleting non-existent task', async () => {
      const res = await api.deleteTask('fake-id');
      expect(res.status()).toBe(404);
    });

    test('should not affect other tasks', async () => {
      await api.createTask({ title: 'Keep' });
      const createRes = await api.createTask({ title: 'Delete' });
      const { task } = await createRes.json();

      await api.deleteTask(task.id);

      const listRes = await api.getTasks();
      const body = await listRes.json();
      expect(body.tasks).toHaveLength(1);
      expect(body.tasks[0].title).toBe('Keep');
    });
  });

  test.describe('Edge Cases', () => {
    test('health check should respond', async ({ request }) => {
      const res = await request.get('/api/health');
      expect(res.status()).toBe(200);

      const body = await res.json();
      expect(body.status).toBe('ok');
    });

    test('should return 404 for unknown routes', async ({ request }) => {
      const res = await request.get('/api/nonexistent');
      expect(res.status()).toBe(404);
    });
  });
});
