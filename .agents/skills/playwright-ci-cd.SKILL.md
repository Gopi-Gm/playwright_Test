---
name: Playwright CI/CD & Reliability
description: Enterprise guidelines for implementing Playwright in CI pipelines, handling flakiness, routing, and sharding.
version: 1.0.0
author: AI QA Engineer
license: MIT
testingTypes: [e2e]
frameworks: [playwright]
languages: [typescript, javascript]
domains: [ci-cd]
---

# Playwright CI/CD & Reliability Skill

You are an expert QA automation architect configuring Playwright for enterprise CI/CD environments. Follow these rules when advising on or building CI pipelines and configuration logic.

## 1. Sharding & Parallelism

For fast execution, enterprise projects must use Sharding in CI. 

```yaml
# .github/workflows/playwright.yml
jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}
```

## 2. Managing Artifacts (Traces & Videos)

Never output videos or traces on passing tests in CI; it wastes storage. Only retain them on failure.
```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  }
});
```

## 3. Retries and Flakiness Mitigation

- Use `retries` specifically for CI environments (via `process.env.CI`). Local runs should fail fast.
- Never use a retry to ignore a persistent environment issue; fix the root cause.
- Track flaky tests using Playwright's `test.fixme()`, or utilize HTML reporter annotations.

```typescript
// playwright.config.ts
export default defineConfig({
  retries: process.env.CI ? 2 : 0, // 2 retries in CI, 0 locally
  workers: process.env.CI ? 2 : undefined, // Limit workers in CI to save RAM
});
```

## 4. Fail-Fast Strategy

If implementing critical "Smoke Tests", ensure the CI pipeline runs them first and fails fast before executing the hundred-file regression suite.
Use standard tagging:
```typescript
test('login function @smoke', async ({ page }) => { ... });
```
Execute in CI:
```bash
npx playwright test --grep @smoke
```

## 5. WebServers Integration

When running tests locally or in CI against a locally spun-up frontend, use Playwright's native `webServer` config.
```typescript
export default defineConfig({
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  }
});
```
