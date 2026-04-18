import { Page, expect } from '@playwright/test';

/**
 * Helper utilities for common test operations.
 * Following the Playwright E2E Skill pattern of extracting reusable logic.
 */

/**
 * Login as a user and navigate to the dashboard.
 * Useful as a pre-condition for tests that require an authenticated state.
 */
export async function loginAsUser(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto('#/auth/login', { waitUntil: 'domcontentloaded' });
  await page.locator('#userEmail').fill(email);
  await page.locator('#userPassword').fill(password);
  await page.locator('#login').click();
  await expect(page).toHaveURL(/dash/, { timeout: 15_000 });
}

/**
 * Wait for a toast notification to appear and verify its text.
 */
export async function expectToast(page: Page, text: string): Promise<void> {
  const toast = page.locator('#toast-container');
  await expect(toast).toBeVisible({ timeout: 10_000 });
  await expect(toast).toContainText(text);
}

/**
 * Add a product to cart from the dashboard by its name.
 */
export async function addProductByName(page: Page, productName: string): Promise<void> {
  const card = page.locator('.card').filter({ hasText: productName });
  await card.locator('text= Add To Cart').click();
}

/**
 * Generate a unique string for test data (e.g. email suffix).
 */
export function uniqueId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
}
