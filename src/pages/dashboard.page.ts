import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * DashboardPage - Page Object for the main product listing / dashboard page.
 * Appears after a successful login.
 */
export class DashboardPage extends BasePage {
  readonly productCards: Locator;
  readonly cartLink: Locator;
  readonly searchInput: Locator;
  readonly ordersLink: Locator;
  readonly signOutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('.card');
    this.cartLink = page.locator('button[routerlink="/dashboard/cart"]');
    this.searchInput = page.getByPlaceholder('search');
    this.ordersLink = page.locator('button[routerlink*="myorders"]');
    this.signOutButton = page.getByRole('button', { name: 'Sign Out' });
  }

  /**
   * Navigate to the dashboard page.
   */
  async goto(): Promise<void> {
    await this.navigate('/dashboard/dash');
  }

  /**
   * Get all product names visible on the dashboard.
   */
  async getProductNames(): Promise<string[]> {
    const names = this.page.locator('.card b');
    return names.allTextContents();
  }

  /**
   * Add a product to the cart by its name.
   */
  async addProductToCart(productName: string): Promise<void> {
    const productCard = this.productCards.filter({ hasText: productName });
    await productCard.locator('text= Add To Cart').click();
  }

  /**
   * Search for a product by name.
   */
  async searchProduct(name: string): Promise<void> {
    await this.searchInput.fill(name);
    // Wait for search results to filter
    await this.page.waitForTimeout(500); // minor exception: debounce wait
  }

  /**
   * Get the count of product cards currently displayed.
   */
  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  /**
   * Navigate to the cart page.
   */
  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  /**
   * Navigate to orders page.
   */
  async goToOrders(): Promise<void> {
    await this.ordersLink.click();
  }

  /**
   * Assert the dashboard page is loaded successfully.
   */
  async expectPageLoaded(): Promise<void> {
    await expect(this.productCards.first()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Assert a specific product is visible on the page.
   */
  async expectProductVisible(productName: string): Promise<void> {
    await expect(this.page.locator('.card b').filter({ hasText: productName })).toBeVisible();
  }
}
