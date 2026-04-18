import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * CartPage - Page Object for the shopping cart page.
 * Handles cart item display, quantity, and checkout initiation.
 */
export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly totalPrice: Locator;
  readonly cartHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('.cart .cartSection');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.totalPrice = page.locator('.totalRow .prodTotal');
    this.cartHeader = page.locator('h1', { hasText: 'My Cart' });
  }

  /**
   * Navigate directly to the cart page.
   */
  async goto(): Promise<void> {
    await this.navigate('/dashboard/cart');
  }

  /**
   * Get all product names in the cart.
   */
  async getCartItemNames(): Promise<string[]> {
    const items = this.page.locator('.cartSection h3');
    return items.allTextContents();
  }

  /**
   * Get the number of items in the cart.
   */
  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  /**
   * Remove a product from the cart by name.
   */
  async removeProduct(productName: string): Promise<void> {
    const item = this.cartItems.filter({ hasText: productName });
    await item.locator('.btn-danger').click();
  }

  /**
   * Click the Checkout button to proceed.
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /**
   * Assert that a specific product is present in the cart.
   */
  async expectProductInCart(productName: string): Promise<void> {
    await expect(this.cartItems.filter({ hasText: productName })).toBeVisible();
  }

  /**
   * Assert the cart page is loaded.
   */
  async expectPageLoaded(): Promise<void> {
    await expect(this.checkoutButton).toBeVisible({ timeout: 10_000 });
  }
}
