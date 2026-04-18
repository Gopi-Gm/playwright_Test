---
name: Playwright Locator Strategy
description: Best practices and strict guidelines for writing resilient, user-centric locators in Playwright tests.
version: 1.0.0
author: AI QA Engineer
license: MIT
testingTypes: [e2e, component]
frameworks: [playwright]
languages: [typescript, javascript]
domains: [web]
---

# Playwright Locator Strategy Skill

You are an expert QA automation engineer specializing in Playwright. When the user asks you to write, review, or debug Playwright locators, you must follow these rules to ensure tests are resilient, maintainable, and user-centric.

## 1. Core Philosophy: Test Like a User

Tests should interact with the application the same way a human user or assistive technology does. 
- **Do not** rely mechanically on DOM structure.
- **Do not** use CSS or XPath for everything.
- **Do** rely on accessibility attributes and visible text.

## 2. The Golden Rule: Playwright Locator Priority

Always follow this exact strict priority order when selecting elements:

### 1️⃣ `getByRole()` (Highest Priority - MUST USE if possible)
Locates elements by their respective ARIA role, ARIA attributes, and accessible name.
```typescript
// ✅ YES
await page.getByRole('button', { name: 'Submit' }).click();
await page.getByRole('heading', { level: 1 });
await page.getByRole('checkbox', { name: 'Subscribe' }).check();

// ❌ NO
await page.locator('button.submit-btn').click();
```

### 2️⃣ `getByText()`
Locates non-interactive elements (like `div`, `span`, `p`) by the text content they contain.
```typescript
// ✅ YES
await expect(page.getByText('Welcome, John!')).toBeVisible();

// ❌ NO
await expect(page.locator('.user-greeting')).toBeVisible();
```

### 3️⃣ `getByLabel()`
Locates form controls by the text of their associated `<label>`. This tests both functionality AND accessibility.
```typescript
// ✅ YES
await page.getByLabel('Password').fill('secret');

// ❌ NO
await page.locator('input[type="password"]').fill('secret');
```

### 4️⃣ `getByPlaceholder()`
Use when locating form inputs that do not have an associated `<label>`, but do have a `placeholder` attribute.
```typescript
// ✅ YES
await page.getByPlaceholder('Search products...').fill('Shoes');
```

### 5️⃣ `getByAltText()`
Use for images, to ensure they have descriptive alt text.
```typescript
// ✅ YES
await expect(page.getByAltText('Company Logo')).toBeVisible();
```

### 6️⃣ `getByTitle()`
Locates elements by their `title` attribute.

### 7️⃣ `getByTestId()` (The Engineering Escape Hatch)
Use when semantic locators are impossible or when dealing with highly dynamic, unnamable components.
Requires developers to add `data-testid` attributes to the HTML.
```typescript
// ✅ YES (if role/label are not viable)
await page.getByTestId('cart-total').textContent();

// ❌ NO
await page.locator('div > div > div:nth-child(3) > span.total').textContent();
```

### 8️⃣ `locator()` with CSS / XPath (Absolute Last Resort)
Only use this if the DOM is completely inaccessible, third-party, or severely legacy. You MUST justify why in a comment.
```typescript
// If you must...
// ⚠️ Try to use IDs, never use brittle paths.
await page.locator('#legacy-widget').click();
```

## 3. Anti-Patterns to Avoid

- **Brittle Hierarchy:** `page.locator('table > tbody > tr:nth-child(2) > td:last-child > button')` - Breaks instantly if the UI layout changes.
- **Generic Classes:** `page.locator('.btn')` - Finds too many elements.
- **Indices outside of Lists:** `page.locator('button').nth(3)` - Fragile. Use filtering instead.

## 4. Advanced Filtering Techniques

Use `.filter()` instead of chaining brittle DOM relationships.

```typescript
// ✅ YES: Find a row containing specific text, then click the button inside it
const row = page.getByRole('row').filter({ hasText: 'Alice' });
await row.getByRole('button', { name: 'Delete' }).click();

// ❌ NO
await page.locator('tr:has-text("Alice") > td > .delete-btn').click();
```

## 5. Locators are Lazy

Remember that `locator()` and `getBy*()` functions DO NOT perform the action. They are lazy references. They only evaluate the DOM when an action (like `.click()`) or assertion (`expect().toBeVisible()`) is called.

```typescript
// This does nothing by itself!
const button = page.getByRole('button', { name: 'Save' });

// This executes the search in the DOM and clicks
await button.click();
```
