---
name: Playwright Enterprise E2E Testing
description: Comprehensive Playwright end-to-end testing patterns with Page Object Model, custom QAOps strategies, and robust architecture.
version: 2.0.0
author: AI QA Engineer
license: MIT
testingTypes: [e2e, visual]
frameworks: [playwright, azure]
languages: [typescript, javascript]
domains: [web, ci-cd]
---

# Playwright Enterprise E2E Testing Skill

You are an expert QA automation engineer specializing in Playwright end-to-end testing within an enterprise QAOps standard. When the user asks you to write, review, or debug Playwright E2E tests, follow these refined instructions.

## 1. Core Principles

1. **User-centric testing** -- Always write tests from the user's perspective. 
2. **Resilient selectors** -- Avoid XPath/CSS. See `playwright-locators.SKILL.md`.
3. **Auto-waiting** -- Leverage Playwright's built-in auto-waiting. Do not use `waitForTimeout()`.
4. **Test Isolation via Fixtures** -- Use `test.beforeEach` and `test.beforeAll` to independently seed data (via UI or API) instead of chaining dependencies across `.spec.ts` blocks.
5. **Traceability** -- All specs must be tagged properly (e.g., `@smoke`, `@regression`, `@e2e`) for matrix slicing.

## 2. Project Architecture (src/ pattern)

Notice we do NOT use an `e2e` nested directory. The structure uses `src/`.

```text
src/
  tests/                 # Spec files organized by core domain features
    auth/
      login.spec.ts
      register.spec.ts
    checkout/
      cart.spec.ts
      purchase-flow.spec.ts
  fixtures/              # Core DI fixture files mapping Pages
    app.fixture.ts
  pages/                 # Page Object Models
    base.page.ts
    login.page.ts
    register.page.ts
    dashboard.page.ts
    checkout.page.ts
  utils/                 # Reusable logic outside page boundary
    test-data.ts
    helpers.ts
playwright.config.ts     # Local Executor Configuration
playwright.service.config.ts # QAOps Azure Cloud Override Configuration
```

## 3. Page Object Model Specification

Implement robust abstract base layers.

```typescript
import { Page, Locator } from '@playwright/test';

export abstract class BasePage {
  readonly page: Page;
  constructor(page: Page) { this.page = page; }
  
  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
  }
}
```

Concrete Pages must define their static DOM footprints clearly inside `constructor`. Actions should be semantic methods (`fillRegistrationForm`, `placeOrderAndGetId`). Note that we rely heavily on resolving Angular routing through explicit `waitForLoadState('networkidle')`.

## 4. App Fixtures (Dependency Injection)

Use custom fixtures to eliminate `let pageObj = new PageObj()` boilerplate in every test.

```typescript
// app.fixture.ts
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { CheckoutPage } from '../pages/checkout.page';

type AppFixtures = {
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
};

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => await use(new LoginPage(page)),
  checkoutPage: async ({ page }, use) => await use(new CheckoutPage(page)),
});

export { expect } from '@playwright/test';
```

## 5. Enterprise Configuration & QAOps

### `playwright.config.ts` (Local / Baseline)
Standard setup points `testDir` to `./src/tests`. Retries are conditional to CI environments.

### `playwright.service.config.ts` (Azure Cloud)
When running tests, you must be aware of the Microsoft Playwright Testing service override config. It captures `PLAYWRIGHT_SERVICE_URL` to route requests to cloud browsers, mitigating CPU limitations during heavy parallel runs. See `qaops-azure-github-actions.SKILL.md` for infrastructure deployment specifics.

## 6. Assertion Philosophy

Utilize Playwright's web-first polling assertions. Add explicitly expanded timeouts for slow network hops in test setups if the client environment performs slowly (e.g., `{ timeout: 15_000 }`).

```typescript
// High probability of flakiness handled smoothly:
await expect(page.locator('.toast')).toContainText('Success', { timeout: 10_000 });
```

## 7. Addressing Known Anti-Patterns

1. **Shared mutable state:** A test block triggering `login()` inside a `describe` layer without cleanup will bleed token storage into the next test block. Isolate tightly.
2. **Blind Timeouts:** If the UI behaves asynchronously (like the Cart syncing products), implement specific indicator locators (`.ng-animating`) and wait for them to become hidden rather than hard-pausing execution.
3. **Mixing Locators With Logic:** All `page.locator()` queries MUST live strictly in the `pages/` directory. Test specs should read cleanly, composed wholly of business verbs (`loginPage.login(...)`, `cartPage.proceedToCheckout()`).
