import { test, expect } from '../../fixtures/app.fixture';
import { validUser } from '../../utils/test-data';
import { loginAsUser } from '../../utils/helpers';

/**
 * API Interception / Network Mocking E2E Tests
 *
 * Demonstrates Playwright's network interception capabilities
 * as outlined in the Playwright E2E Testing Skill.
 */
test.describe('Network Interception', () => {

  test('should intercept and verify API calls on login @network', async ({ page }) => {
    // Monitor the login API call
    const responsePromise = page.waitForResponse('**/api/ecom/auth/login');

    await page.goto('#/auth/login', { waitUntil: 'domcontentloaded' });
    await page.getByPlaceholder('email@example.com').fill(validUser.email);
    await page.getByPlaceholder('enter your passsword').fill(validUser.password);
    await page.getByRole('button', { name: 'Login' }).click();

    // Verify the API response
    const response = await responsePromise;
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.token).toBeTruthy();
  });

  test('should mock product API and display custom data @network', async ({ page }) => {
    // Mock the products API
    await page.route('**/api/ecom/product/get-all-products', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [
            {
              _id: 'mock1',
              productName: 'MOCKED PRODUCT',
              productPrice: 99,
              productCategory: 'fashion',
              productSubCategory: 'shirts',
              productImage: '',
              productDescription: 'This is a mocked product for testing',
            },
          ],
          message: 'All Products fetched Successfully',
        }),
      });
    });

    // Login first
    await loginAsUser(page, validUser.email, validUser.password);

    // Verify mocked product appears
    await expect(page.getByText('MOCKED PRODUCT')).toBeVisible({ timeout: 10_000 });
  });
});
