import { test, expect } from '@playwright/test';
import { login, resetBackend } from '../helpers/e2e-helpers.js';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page, request }) => {
    await resetBackend(request);
    await page.goto('/');
  });

  test('should display login form on initial load', async ({ page }) => {
    await expect(page.getByTestId('login-form')).toBeVisible();
    await expect(page.getByTestId('username-input')).toBeVisible();
    await expect(page.getByTestId('password-input')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    await login(page);

    await expect(page.getByTestId('user-info')).toContainText('admin');
    await expect(page.getByTestId('login-form')).not.toBeVisible();
  });

  test('should show error with invalid credentials', async ({ page }) => {
    await page.getByTestId('username-input').fill('admin');
    await page.getByTestId('password-input').fill('wrong');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
    await expect(page.getByTestId('login-error')).toContainText('Invalid credentials');
  });

  test('should show error when fields are empty', async ({ page }) => {
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('login-error')).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    await login(page);
    await page.getByTestId('logout-btn').click();

    await expect(page.getByTestId('login-form')).toBeVisible();
  });

  test('should persist session across page reloads', async ({ page }) => {
    await login(page);
    await page.reload();

    await expect(page.getByTestId('user-info')).toBeVisible();
  });
});
