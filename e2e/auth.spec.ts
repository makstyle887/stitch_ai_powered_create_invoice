
import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
    test('should show login page', async ({ page }) => {
        await page.goto('/')
        await expect(page).toHaveURL(/\/login/)
        await expect(page.locator('h1')).toContainText('Sign In')
    })

    test('should allow entering email', async ({ page }) => {
        await page.goto('/login')
        const emailInput = page.locator('input[type="email"]')
        await emailInput.fill('test@example.com')
        await expect(emailInput).toHaveValue('test@example.com')
    })
})
