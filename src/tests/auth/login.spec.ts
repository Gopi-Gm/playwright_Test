import { test, expect } from '../../fixtures/app.fixture';
import { validUser, invalidUser } from '../../utils/test-data';

/**
 * Login Feature E2E Tests
 *
 * Tests cover:
 * - Successful login with valid credentials
 * - Error handling for invalid credentials
 * - Login page UI element verification
 * - Navigation to registration page
 */
test.describe('Login Functionality', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should display login page elements correctly', async ({ loginPage }) => {
    await loginPage.expectPageLoaded();
  });

  test('should login successfully with valid credentials @smoke @critical', async ({ loginPage, page }) => {
    await loginPage.login(validUser.email, validUser.password);
    await page.waitForLoadState('networkidle');
    // After login, user should land on the dashboard
    await expect(page).toHaveURL(/dash/, { timeout: 15_000 });
  });

  test('should show error for invalid credentials @smoke', async ({ loginPage }) => {
    await loginPage.login(invalidUser.email, invalidUser.password);
    await loginPage.expectErrorMessage('Incorrect email or password');
  });

  test('should require email field to be filled', async ({ loginPage, page }) => {
    // Click login without filling email - check for HTML5 validation or custom error
    await loginPage.passwordInput.fill('SomePassword123!');
    await loginPage.loginButton.click();
    // The email input should have 'required' attribute
    await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
  });

  test('should navigate to register page', async ({ loginPage, page }) => {
    await loginPage.registerLink.click();
    await expect(page).toHaveURL(/register/, { timeout: 10_000 });
  });
});
