/**
 * E2E test helpers — reusable page object actions.
 */

export async function login(page, username = 'admin', password = 'admin123') {
  await page.getByTestId('username-input').fill(username);
  await page.getByTestId('password-input').fill(password);
  await page.getByTestId('login-submit').click();
  await page.getByTestId('user-info').waitFor({ state: 'visible' });
}

export async function createTask(page, { title, description = '', status = 'todo' }) {
  await page.getByTestId('add-task-btn').click();
  await page.getByTestId('task-form').waitFor({ state: 'visible' });
  await page.getByTestId('task-title-input').fill(title);
  if (description) {
    await page.getByTestId('task-description-input').fill(description);
  }
  if (status !== 'todo') {
    await page.getByTestId('task-status-select').selectOption(status);
  }
  await page.getByTestId('task-submit-btn').click();
  await page.getByTestId('task-form').waitFor({ state: 'detached' });
}

export async function resetBackend(request) {
  await request.post('http://localhost:3001/api/test/reset');
}
