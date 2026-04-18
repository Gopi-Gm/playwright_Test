import { test, expect } from '../../fixtures/app.fixture';
import { uniqueId } from '../../utils/helpers';
import { testProducts } from '../../utils/test-data';

test.describe('End-to-End Purchase Flow', () => {
  let userCreds: { email: string; password: string };

  test.beforeAll(async ({ browser }) => {
    // Generate isolated data per test run to prevent flakiness
    userCreds = {
      email: `purchaser_${uniqueId()}@example.com`,
      password: 'Password@123'
    };
    
    // UI setup: Register user prior to execution block
    const page = await browser.newPage();
    await page.goto('https://rahulshettyacademy.com/client/#/auth/register', { waitUntil: 'networkidle' });
    await page.locator('#firstName').fill('Test');
    await page.locator('#lastName').fill('Buyer');
    await page.locator('#userEmail').fill(userCreds.email);
    await page.locator('#userMobile').fill('1234567890');
    await page.locator('select[formcontrolname="occupation"]').selectOption('Engineer');
    await page.locator('input[value="Male"]').click();
    await page.locator('#userPassword').fill(userCreds.password);
    await page.locator('#confirmPassword').fill(userCreds.password);
    await page.locator('input[type="checkbox"]').check();
    await page.locator('#login').click(); // Register button
    await expect(page.locator('#toast-container')).toContainText('Registered Successfully', { timeout: 10000 });
    await page.close();
  });

  test('should complete realistic E2E user checkout journey @e2e @critical', async ({ 
    loginPage, 
    dashboardPage, 
    cartPage, 
    checkoutPage, 
    ordersPage 
  }) => {
    // 1. Authenticate user
    await loginPage.goto();
    await loginPage.login(userCreds.email, userCreds.password);
    await dashboardPage.expectPageLoaded();

    // 2. Select products to purchase
    await dashboardPage.addProductToCart(testProducts.zara);
    await dashboardPage.page.waitForTimeout(1000); // UI sync stabilization

    // 3. Navigate to Cart
    await dashboardPage.goToCart();
    await cartPage.expectPageLoaded();
    await cartPage.expectProductInCart(testProducts.zara);

    // 4. Initiate Checkout
    await cartPage.proceedToCheckout();
    
    // 5. Fill Checkout parameters
    await checkoutPage.enterShippingCountry('Ind', 'India');
    await checkoutPage.placeOrder();
    await checkoutPage.verifyConfirmationMessage();
    const orderId = await checkoutPage.getOrderId();

    // 6. Verify in Order History
    await ordersPage.goto();
    await ordersPage.expectPageLoaded();
    await ordersPage.expectOrderVisible(orderId);
  });
});
