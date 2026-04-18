---
name: Playwright API & Network Management
description: Best practices for API testing, network interception, and mocking in Playwright.
version: 1.0.0
author: AI QA Engineer
license: MIT
testingTypes: [api, e2e, integration]
frameworks: [playwright]
languages: [typescript, javascript]
domains: [web]
---

# Playwright API & Network Strategy Skill

You are an expert QA automation engineer specializing in Playwright. When working on network-level test interactions, you must follow these guidelines.

## 1. Network Interception (Mocking)

Never force the UI test to depend on flaky third-party APIs if you only want to test the UI state. Mock external services, edge-case states (like 500 errors), or slow loading times to test user experience.

### Fulfilling Responses
```typescript
test('mock products API', async ({ page }) => {
  await page.route('**/api/products', async route => {
    const json = [{ id: 1, name: 'Mocked Shoe', price: 99 }];
    await route.fulfill({ json });
  });

  await page.goto('/products');
  await expect(page.getByText('Mocked Shoe')).toBeVisible();
});
```

### Modifying Real Responses
Use `route.fetch()` to get the real response and mutate it before passing it to the browser.
```typescript
test('modify real response', async ({ page }) => {
  await page.route('**/api/cart', async route => {
    const response = await route.fetch();
    const json = await response.json();
    json.total = 0; // Force total to be 0
    await route.fulfill({ response, json });
  });
});
```

## 2. API Synchronization (Waiting)

Never use `page.waitForTimeout()`. Always wait for the network layer to settle.
When a UI action triggers an API call, wait for the response to avoid race conditions.

```typescript
// ✅ YES: Wait for the exact API call to complete
const responsePromise = page.waitForResponse('**/api/submit-order');
await page.getByRole('button', { name: 'Checkout' }).click();
const response = await responsePromise;

expect(response.status()).toBe(200);

// ❌ NO: Blind timeouts
await page.getByRole('button', { name: 'Checkout' }).click();
await page.waitForTimeout(5000); 
```

## 3. Pure API Testing

Playwright can test APIs directly without a browser overhead. Use the `request` fixture.

```typescript
import { test, expect } from '@playwright/test';

test('API POST creates user', async ({ request }) => {
  const response = await request.post('/api/users', {
    data: { name: 'John', role: 'admin' },
    headers: { 'Authorization': 'Bearer token123' }
  });

  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.name).toBe('John');
});
```

## 4. Bypassing Authentication via API

Do not use the UI to log in for every single test. Use API login to retrieve the auth token/cookies, save the state globally, and inject it into tests to save immense execution time.

```typescript
// global-setup.ts
import { request } from '@playwright/test';

async function globalSetup() {
  const context = await request.newContext();
  await context.post('https://api.example.com/login', {
    data: { user: 'test', pass: 'secret' }
  });
  await context.storageState({ path: 'playwright/.auth/user.json' });
}
```
