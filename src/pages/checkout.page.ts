import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * CheckoutPage - Page Object for the order placement process.
 */
export class CheckoutPage extends BasePage {
  readonly countryInput: Locator;
  readonly countryDropdownResults: Locator;
  readonly submitOrderButton: Locator;
  readonly confirmationMessage: Locator;
  readonly orderIdText: Locator;

  constructor(page: Page) {
    super(page);
    this.countryInput = page.getByPlaceholder('Select Country');
    this.countryDropdownResults = page.locator('.ta-results button');
    this.submitOrderButton = page.locator('.action__submit');
    this.confirmationMessage = page.locator('.hero-primary');
    this.orderIdText = page.locator('.em-spacer-1 .ng-star-inserted');
  }

  async enterShippingCountry(searchTerm: string, exactMatch: string): Promise<void> {
    await this.countryInput.pressSequentially(searchTerm, { delay: 100 });
    const dropdown = this.page.locator('.ta-results');
    await dropdown.waitFor({ state: 'visible' });
    await this.countryDropdownResults.filter({ hasText: exactMatch }).first().click();
  }

  async placeOrder(): Promise<void> {
    await this.submitOrderButton.click();
  }

  async verifyConfirmationMessage(): Promise<void> {
    await expect(this.confirmationMessage).toContainText('Thankyou for the order');
  }

  async getOrderId(): Promise<string> {
    const text = await this.orderIdText.first().textContent();
    // Assuming format " | 66185bbbc... | "
    return text ? text.replace(/\|/g, '').trim() : '';
  }
}
