# Task: Set Up E2E Testing Framework

**Category:** Infrastructure

## Description

Configure Playwright for end-to-end testing. E2E tests verify the full user flow works correctly - from typing in chat to seeing the car change.

## Acceptance Criteria

- [ ] Playwright is installed at the root level
- [ ] Playwright config is created
- [ ] E2E tests can start both client and server
- [ ] A sample E2E test passes
- [ ] Tests run in CI-compatible headless mode
- [ ] `pnpm test:e2e` script works

## Implementation Details

**Install at root:**
```bash
pnpm add -D @playwright/test
npx playwright install
```

**playwright.config.ts:**
```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm dev:server',
      url: 'http://localhost:3001/health',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm dev:client',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
    },
  ],
})
```

**Sample E2E test (e2e/app.spec.ts):**
```typescript
import { test, expect } from '@playwright/test'

test('app loads and shows garage viewer', async ({ page }) => {
  await page.goto('/')

  // Check that the 3D canvas exists
  await expect(page.locator('canvas')).toBeVisible()

  // Check that chat panel exists
  await expect(page.getByText('Design Assistant')).toBeVisible()
})
```

**Root package.json:**
```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

## Dependencies

- R0-10: Set Up Dev Scripts
- R0-11: Set Up Testing Framework
