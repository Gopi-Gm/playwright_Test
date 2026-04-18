import { Page, Locator } from '@playwright/test';

/**
 * BasePage - abstract base class for all page objects.
 * Encapsulates common page-level actions shared across all pages.
 *
 * Following the Page Object Model (POM) pattern from the Playwright E2E Skill.
 */
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a relative path (resolved against baseURL in config).
   */
  async navigate(path: string): Promise<void> {
    const targetPath = path.startsWith('/') ? `#${path}` : `#/${path}`;
    await this.page.goto(targetPath, { waitUntil: 'domcontentloaded' });
  }

  /**
   * Wait for the page to fully load (network idle).
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the current page title.
   */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /**
   * Take a full-page screenshot and save it with the given name.
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  /**
   * Get current page URL.
   */
  async getCurrentURL(): Promise<string> {
    return this.page.url();
  }
}
