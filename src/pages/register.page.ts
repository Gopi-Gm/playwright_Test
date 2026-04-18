import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * RegisterPage - Page Object for the account creation page.
 */
export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly occupationDropdown: Locator;
  readonly genderMaleRadio: Locator;
  readonly genderFemaleRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly ageCheckbox: Locator;
  readonly registerButton: Locator;
  readonly getStartedLink: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('#firstName');
    this.lastNameInput = page.locator('#lastName');
    this.emailInput = page.locator('#userEmail');
    this.phoneInput = page.locator('#userMobile');
    this.occupationDropdown = page.locator('select[formcontrolname="occupation"]');
    this.genderMaleRadio = page.locator('input[value="Male"]');
    this.genderFemaleRadio = page.locator('input[value="Female"]');
    this.passwordInput = page.locator('#userPassword');
    this.confirmPasswordInput = page.locator('#confirmPassword');
    this.ageCheckbox = page.locator('input[type="checkbox"]');
    // Note: The UI incorrectly uses id="login" for the register button. Using text to be safe.
    this.registerButton = page.locator('#login');
    this.getStartedLink = page.getByRole('link', { name: 'Register', exact: true }).first();
  }

  async goto(): Promise<void> {
    await this.navigate('/auth/register');
    await this.page.waitForLoadState('networkidle');
  }

  async fillRegistrationForm(data: any): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.occupationDropdown.selectOption(data.occupation);
    
    if (data.gender === 'Female') {
      await this.genderFemaleRadio.click();
    } else {
      await this.genderMaleRadio.click();
    }

    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.password); // confirm must match
    await this.ageCheckbox.check();
  }

  async submitRegistration(): Promise<void> {
    await this.registerButton.click();
  }
}
