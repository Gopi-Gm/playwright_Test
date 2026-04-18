/**
 * Test Data - Centralized test data for consistent, maintainable tests.
 * Following the Playwright E2E Skill best practice of separating test data from test logic.
 */

export const validUser = {
  email: 'anshika@gmail.com',
  password: 'Iamking@000',
};

export const invalidUser = {
  email: 'invalid@example.com',
  password: 'WrongPassword123!',
};

export const testProducts = {
  adidas: 'ADIDAS ORIGINAL',
  iphone: 'IPHONE 13 PRO',
  zara: 'ZARA COAT 3',
};

export const urls = {
  login: '/auth/login',
  dashboard: '/dashboard/dash',
  cart: '/dashboard/cart',
  orders: '/dashboard/myorders',
};
