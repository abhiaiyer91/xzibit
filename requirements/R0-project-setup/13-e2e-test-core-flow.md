# Task: E2E Tests for Core User Flow

**Category:** Integration

## Description

Write end-to-end tests that verify the complete user journey - from loading the app to customizing the car via chat. These tests are the ultimate verification that the system works.

## Acceptance Criteria

- [ ] App loads successfully
- [ ] 3D viewer displays car
- [ ] Chat panel is interactive
- [ ] Sending a message updates the car
- [ ] Multiple customizations work in sequence
- [ ] All tests pass in CI (headless)

## Implementation Details

**Core flow test:**
```typescript
// e2e/core-flow.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Core User Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Wait for 3D scene to load
    await page.waitForSelector('canvas')
  })

  test('app loads with viewer and chat', async ({ page }) => {
    // 3D canvas is present
    await expect(page.locator('canvas')).toBeVisible()

    // Chat panel is present
    await expect(page.getByText('Design Assistant')).toBeVisible()

    // Chat input is present
    await expect(page.getByPlaceholderText(/describe/i)).toBeVisible()
  })

  test('can send a message and receive response', async ({ page }) => {
    const input = page.getByPlaceholderText(/describe/i)
    const sendButton = page.getByRole('button', { name: /send/i })

    // Send a message
    await input.fill('Make it red')
    await sendButton.click()

    // User message appears
    await expect(page.getByText('Make it red')).toBeVisible()

    // Wait for AI response (may take a few seconds)
    await expect(page.locator('[data-role="assistant"]').first()).toBeVisible({
      timeout: 30000,
    })
  })

  test('car color changes after request', async ({ page }) => {
    // This test verifies the integration works
    // We can't easily verify WebGL color, but we can verify:
    // 1. Request is sent
    // 2. Response is received
    // 3. No errors occur

    const input = page.getByPlaceholderText(/describe/i)
    await input.fill('Change the color to Guards Red')
    await input.press('Enter')

    // Wait for response
    await expect(page.getByText(/red|guards|done|changed/i)).toBeVisible({
      timeout: 30000,
    })

    // No error messages
    await expect(page.getByText(/error|sorry|failed/i)).not.toBeVisible()
  })

  test('multiple customizations in sequence', async ({ page }) => {
    const input = page.getByPlaceholderText(/describe/i)

    // First change: color
    await input.fill('Make it midnight blue')
    await input.press('Enter')
    await expect(page.locator('[data-role="assistant"]')).toHaveCount(1, {
      timeout: 30000,
    })

    // Second change: finish
    await input.fill('Make it matte')
    await input.press('Enter')
    await expect(page.locator('[data-role="assistant"]')).toHaveCount(2, {
      timeout: 30000,
    })

    // Third change: wheels
    await input.fill('Gold wheels please')
    await input.press('Enter')
    await expect(page.locator('[data-role="assistant"]')).toHaveCount(3, {
      timeout: 30000,
    })
  })

  test('input is disabled while loading', async ({ page }) => {
    const input = page.getByPlaceholderText(/describe/i)

    await input.fill('Make it red')
    await input.press('Enter')

    // Input should be disabled immediately after sending
    await expect(input).toBeDisabled()

    // Wait for response
    await expect(page.locator('[data-role="assistant"]').first()).toBeVisible({
      timeout: 30000,
    })

    // Input should be enabled again
    await expect(input).toBeEnabled()
  })
})
```

**Camera interaction test:**
```typescript
// e2e/camera-controls.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Camera Controls', () => {
  test('can orbit around the car', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('canvas')

    const canvas = page.locator('canvas')

    // Perform drag to rotate
    await canvas.dragTo(canvas, {
      sourcePosition: { x: 300, y: 300 },
      targetPosition: { x: 500, y: 300 },
    })

    // If no error, orbit controls work
    // We can't easily verify camera position in WebGL
  })

  test('can zoom in and out', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('canvas')

    const canvas = page.locator('canvas')

    // Scroll to zoom
    await canvas.hover()
    await page.mouse.wheel(0, -100) // Zoom in
    await page.mouse.wheel(0, 100) // Zoom out

    // If no error, zoom works
  })
})
```

**Error handling test:**
```typescript
// e2e/error-handling.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Error Handling', () => {
  test('handles API errors gracefully', async ({ page }) => {
    // Intercept API calls and force an error
    await page.route('**/api/chat', (route) => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal server error' }),
      })
    })

    await page.goto('/')
    await page.waitForSelector('canvas')

    const input = page.getByPlaceholderText(/describe/i)
    await input.fill('Make it red')
    await input.press('Enter')

    // Should show error message, not crash
    await expect(page.getByText(/sorry|error|try again/i)).toBeVisible({
      timeout: 10000,
    })
  })

  test('app recovers after error', async ({ page }) => {
    let shouldFail = true

    await page.route('**/api/chat', (route) => {
      if (shouldFail) {
        shouldFail = false
        route.fulfill({
          status: 500,
          body: JSON.stringify({ error: 'Internal server error' }),
        })
      } else {
        // Let real request through
        route.continue()
      }
    })

    await page.goto('/')
    await page.waitForSelector('canvas')

    const input = page.getByPlaceholderText(/describe/i)

    // First request fails
    await input.fill('Make it red')
    await input.press('Enter')
    await expect(page.getByText(/sorry|error/i)).toBeVisible({ timeout: 10000 })

    // Second request should work
    await input.fill('Make it blue')
    await input.press('Enter')
    await expect(page.getByText(/blue|done|changed/i)).toBeVisible({
      timeout: 30000,
    })
  })
})
```

## Dependencies

- R0-12: Set Up E2E Testing Framework
- All other requirements completed
