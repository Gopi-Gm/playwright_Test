import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * OrdersPage - Page Object for the orders history page.
 * Handles viewing past orders and order details.
 */
export class OrdersPage extends BasePage {
  readonly orderRows: Locator;
  readonly ordersHeader: Locator;
  readonly orderIdColumn: Locator;

  constructor(page: Page) {
    super(page);
    this.orderRows = page.locator('tbody tr');
    this.ordersHeader = page.locator('h1', { hasText: 'Your Orders' });
    this.orderIdColumn = page.locator('tbody tr th');
  }

  /**
   * Navigate to the orders page.
   */
  async goto(): Promise<void> {
    await this.navigate('/dashboard/myorders');
  }

  /**
   * Get all order IDs listed on the page.
   */
  async getOrderIds(): Promise<string[]> {
    return this.orderIdColumn.allTextContents();
  }

  /**
   * Get the total number of orders.
   */
  async getOrderCount(): Promise<number> {
    return this.orderRows.count();
  }

  /**
   * Click on a specific order to view its details.
   */
  async viewOrderDetails(orderId: string): Promise<void> {
    await this.page.getByText(orderId).click();
  }

  /**
   * Assert the orders page is loaded.
   */
  async expectPageLoaded(): Promise<void> {
    await expect(this.orderRows.first()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Assert a specific order ID is visible in the list.
   */
  async expectOrderVisible(orderId: string): Promise<void> {
    await expect(this.page.getByText(orderId)).toBeVisible();
  }
}
