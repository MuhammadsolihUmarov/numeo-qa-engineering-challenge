import { test, expect } from '@playwright/test';
import { login, createTask, resetBackend } from '../helpers/e2e-helpers.js';

test.describe('Task Management (CRUD)', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetBackend(request);
    await page.goto('/');
    await login(page);
  });

  test.describe('Create', () => {
    test('should create a new task', async ({ page }) => {
      await createTask(page, {
        title: 'My New Task',
        description: 'Test description',
      });

      await expect(page.getByTestId('task-list')).toBeVisible();
      await expect(page.getByText('My New Task')).toBeVisible();
      await expect(page.getByText('Test description')).toBeVisible();
    });

    test('should create task with specific status', async ({ page }) => {
      await createTask(page, {
        title: 'Done Task',
        status: 'done',
      });

      const statusBadge = page.getByTestId('task-status');
      await expect(statusBadge).toContainText('done');
    });

    test('should show validation error for empty title', async ({ page }) => {
      await page.getByTestId('add-task-btn').click();
      await page.getByTestId('task-submit-btn').click();

      await expect(page.getByTestId('form-error')).toBeVisible();
      await expect(page.getByTestId('form-error')).toContainText('Title is required');
    });

    test('should cancel task creation', async ({ page }) => {
      await page.getByTestId('add-task-btn').click();
      await expect(page.getByTestId('task-form')).toBeVisible();

      await page.getByTestId('task-cancel-btn').click();
      await expect(page.getByTestId('task-form')).not.toBeVisible();
    });

    test('should create multiple tasks', async ({ page }) => {
      await createTask(page, { title: 'Task 1' });
      await createTask(page, { title: 'Task 2' });
      await createTask(page, { title: 'Task 3' });

      const titles = page.getByTestId('task-title');
      await expect(titles).toHaveCount(3);
    });
  });

  test.describe('Read', () => {
    test('should show empty state when no tasks exist', async ({ page }) => {
      await expect(page.getByTestId('empty-state')).toBeVisible();
      await expect(page.getByTestId('empty-state')).toContainText('No tasks yet');
    });

    test('should display task details', async ({ page }) => {
      await createTask(page, {
        title: 'Detailed Task',
        description: 'With full details',
        status: 'in_progress',
      });

      await expect(page.getByText('Detailed Task')).toBeVisible();
      await expect(page.getByText('With full details')).toBeVisible();
      await expect(page.getByTestId('task-status')).toContainText('in_progress');
    });

    test('should refresh task list', async ({ page }) => {
      await createTask(page, { title: 'Refreshable' });
      await page.getByTestId('refresh-btn').click();

      await expect(page.getByText('Refreshable')).toBeVisible();
    });
  });

  test.describe('Update', () => {
    test('should edit task title', async ({ page }) => {
      await createTask(page, { title: 'Original Title' });

      await page.getByTestId('edit-task-btn').click();
      await page.getByTestId('task-title-input').fill('Updated Title');
      await page.getByTestId('task-submit-btn').click();
      await page.getByTestId('task-form').waitFor({ state: 'detached' });

      await expect(page.getByText('Updated Title')).toBeVisible();
      await expect(page.getByText('Original Title')).not.toBeVisible();
    });

    test('should edit task status', async ({ page }) => {
      await createTask(page, { title: 'Status Change' });

      await page.getByTestId('edit-task-btn').click();
      await page.getByTestId('task-status-select').selectOption('done');
      await page.getByTestId('task-submit-btn').click();
      await page.getByTestId('task-form').waitFor({ state: 'detached' });

      await expect(page.getByTestId('task-status')).toContainText('done');
    });

    test('should cancel edit', async ({ page }) => {
      await createTask(page, { title: 'No Change' });

      await page.getByTestId('edit-task-btn').click();
      await page.getByTestId('task-title-input').fill('Changed');
      await page.getByTestId('task-cancel-btn').click();

      await expect(page.getByText('No Change')).toBeVisible();
    });
  });

  test.describe('Delete', () => {
    test('should delete a task', async ({ page }) => {
      await createTask(page, { title: 'Delete Me' });
      await expect(page.getByText('Delete Me')).toBeVisible();

      await page.getByTestId('delete-task-btn').click();

      await expect(page.getByText('Delete Me')).not.toBeVisible();
      await expect(page.getByTestId('empty-state')).toBeVisible();
    });

    test('should delete one task without affecting others', async ({ page }) => {
      await createTask(page, { title: 'Keep This' });
      await createTask(page, { title: 'Remove This' });

      // Delete the second task (last delete button)
      const deleteButtons = page.getByTestId('delete-task-btn');
      await deleteButtons.last().click();

      await expect(page.getByText('Keep This')).toBeVisible();
      await expect(page.getByText('Remove This')).not.toBeVisible();
    });
  });

  test.describe('Full CRUD Flow', () => {
    test('should complete a full create-read-update-delete cycle', async ({ page }) => {
      // Create
      await createTask(page, {
        title: 'E2E Test Task',
        description: 'Full lifecycle',
        status: 'todo',
      });
      await expect(page.getByText('E2E Test Task')).toBeVisible();

      // Read
      await expect(page.getByTestId('task-status')).toContainText('todo');

      // Update
      await page.getByTestId('edit-task-btn').click();
      await page.getByTestId('task-title-input').fill('Updated E2E Task');
      await page.getByTestId('task-status-select').selectOption('done');
      await page.getByTestId('task-submit-btn').click();
      await page.getByTestId('task-form').waitFor({ state: 'detached' });

      await expect(page.getByText('Updated E2E Task')).toBeVisible();
      await expect(page.getByTestId('task-status')).toContainText('done');

      // Delete
      await page.getByTestId('delete-task-btn').click();
      await expect(page.getByTestId('empty-state')).toBeVisible();
    });
  });
});
