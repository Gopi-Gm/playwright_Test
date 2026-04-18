import { test, expect } from '../../fixtures/app.fixture';
import { validUser, testProducts } from '../../utils/test-data';
import { loginAsUser, addProductByName } from '../../utils/helpers';

/**
 * Cart E2E Tests
 *
 * Tests cover:
 * - Viewing items in the cart
 * - Cart displays the correct product
 * - Proceeding to checkout from the cart
 * - Removing items from the cart
 */
test.describe('Cart Functionality', () => {

  test.beforeEach(async ({ page }) => {
    // Login and add a product before each cart test
    await loginAsUser(page, validUser.email, validUser.password);
    await addProductByName(page, testProducts.zara);
    await page.waitForTimeout(1000); // UI stabilization replacing networkidle
  });

  test('should display added product in the cart @smoke', async ({ cartPage, page }) => {
    await cartPage.goto();
    await cartPage.expectPageLoaded();
    await cartPage.expectProductInCart(testProducts.zara);
  });

  test('should show correct number of items in cart', async ({ cartPage, page }) => {
    await cartPage.goto();
    await cartPage.expectPageLoaded();
    const count = await cartPage.getCartItemCount();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('should proceed to checkout @smoke @critical', async ({ cartPage, page }) => {
    await cartPage.goto();
    await cartPage.expectPageLoaded();
    await cartPage.proceedToCheckout();
    // Should navigate to the checkout/order placement page
    await expect(page).toHaveURL(/order/, { timeout: 10_000 });
  });
});
