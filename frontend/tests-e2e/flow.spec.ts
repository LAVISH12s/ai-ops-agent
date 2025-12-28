import { test, expect } from '@playwright/test';

test('full alert to action flow', async ({ page, request }) => {
  // Go to UI
  await page.goto('/');
  await expect(page.locator('text=Autonomous AI Ops Agent')).toBeVisible();

  // Click simulate alert (this hits backend /alerts/simulate)
  await page.click('text=Simulate Alert');

  // Wait a short while for WS update
  await page.waitForTimeout(2000);

  // Select first incident card
  const card = page.locator('text=Recent Incidents').locator('..').locator('div').first();
  await card.click();

  // Ensure details panel shows AI Explanation
  await expect(page.locator('text=AI Explanation')).toBeVisible();

  // Login as admin
  await page.fill('input[aria-label="username"]', 'admin');
  await page.fill('input[aria-label="password"]', 'password');
  await page.click('text=Login');
  await page.waitForTimeout(500);

  // Approve first suggested action if present
  const approveBtn = page.locator('text=Approve').first();
  if (await approveBtn.count() > 0) {
    await approveBtn.click();
    // Wait for action result alert
    await page.waitForTimeout(1000);
  }

  // Check audit log is visible
  await expect(page.locator('text=Action Log')).toBeVisible();
});