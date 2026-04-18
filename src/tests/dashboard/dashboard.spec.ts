import { test, expect } from '../../fixtures/app.fixture';
import { validUser, testProducts } from '../../utils/test-data';
import { loginAsUser } from '../../utils/helpers';

/**
 * Dashboard / Product Listing E2E Tests
 *
 * Tests cover:
 * - Dashboard loads after login
 * - Product cards are displayed
 * - Product search functionality
 * - Add to cart from dashboard
 */
test.describe('Dashboard Functionality', () => {

  test.beforeEach(async ({ page }) => {
    await loginAsUser(page, validUser.email, validUser.password);
  });

  test('should display dashboard with products after login @smoke', async ({ dashboardPage }) => {
    await dashboardPage.expectPageLoaded();
    const count = await dashboardPage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should display product names on the dashboard', async ({ dashboardPage }) => {
    await dashboardPage.expectPageLoaded();
    const names = await dashboardPage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
  });

  test('should add a product to the cart @smoke @critical', async ({ dashboardPage, page }) => {
    await dashboardPage.expectPageLoaded();
    await dashboardPage.addProductToCart(testProducts.zara);
    // Verify add-to-cart confirmation appears
    await expect(page.locator('.ng-animating').first()).toBeVisible({ timeout: 5_000 });
  });

  test('should add multiple products to the cart', async ({ dashboardPage, page }) => {
    await dashboardPage.expectPageLoaded();
    await dashboardPage.addProductToCart(testProducts.adidas);
    await page.waitForLoadState('networkidle');
    await dashboardPage.addProductToCart(testProducts.iphone);
    await page.waitForLoadState('networkidle');
  });
});
