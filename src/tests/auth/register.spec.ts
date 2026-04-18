import { test, expect } from '../../fixtures/app.fixture';
import { uniqueId } from '../../utils/helpers';

import * as fs from 'fs';
import * as path from 'path';

test.describe.serial('Authentication Flow with Dynamic Data', () => {
  let dynamicUserCredentials: any = {};

  test('should validate empty fields @functional', async ({ registerPage, page }) => {
    await registerPage.goto();
    await registerPage.submitRegistration();
    
    // Validate required fields visually show errors
    await expect(page.locator('.invalid-feedback').first()).toBeVisible();
  });

  test('should successfully register a dynamic user and store details @e2e', async ({ registerPage, page }) => {
    await registerPage.goto();
    
    const uniqueEmail = `test_user_${uniqueId()}@example.com`;
    const password = 'Password@123';
    const registrationData = {
      firstName: 'John',
      lastName: 'Playwright',
      email: uniqueEmail,
      phone: '1234567890',
      occupation: 'Engineer',
      gender: 'Male',
      password: password
    };

    await registerPage.fillRegistrationForm(registrationData);
    await registerPage.submitRegistration();
    
    // Expect success toast
    await expect(page.locator('#toast-container')).toContainText('Registered Successfully');

    // Store details securely in a local JSON for future assertions or subsequent processes
    dynamicUserCredentials = { email: uniqueEmail, password: password };
    const authDir = path.join(__dirname, '../../../test-results');
    if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
    fs.writeFileSync(path.join(authDir, 'dynamic-user.json'), JSON.stringify(dynamicUserCredentials));
  });

  test('should login successfully using the dynamically registered user @e2e', async ({ loginPage, page }) => {
    // Asserting the details stored from prior execution
    expect(dynamicUserCredentials.email).toBeDefined();

    await loginPage.goto();
    await loginPage.login(dynamicUserCredentials.email, dynamicUserCredentials.password);
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/dash/, { timeout: 15_000 });
  });
});
