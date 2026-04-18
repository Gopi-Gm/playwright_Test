import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * LoginPage - Page Object for the login/sign-in page.
 * Encapsulates all selectors and actions related to user authentication.
 *
 * Target: https://rahulshettyacademy.com/client/auth/login
 */
export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly forgotPasswordLink: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#userEmail');
    this.passwordInput = page.locator('#userPassword');
    this.loginButton = page.locator('#login');
    this.registerLink = page.getByText('Register here');
    this.forgotPasswordLink = page.getByText('Forgot password?');
    this.errorMessage = page.locator('#toast-container');
  }

  /**
   * Navigate to the login page.
   */
  async goto(): Promise<void> {
    await this.navigate('/auth/login');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Perform login with given email and password.
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /**
   * Assert that an error message is visible and matches the expected text.
   */
  async expectErrorMessage(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible({ timeout: 10_000 });
    await expect(this.errorMessage).toContainText(message);
  }

  /**
   * Assert the login page is loaded.
   */
  async expectPageLoaded(): Promise<void> {
    await expect(this.emailInput).toBeVisible({ timeout: 10_000 });
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }
}
