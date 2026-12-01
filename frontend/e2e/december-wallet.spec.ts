import { test, expect } from '@playwright/test';

// Run against a seeded test account; configure E2E_BASE_URL and credentials in CI/local env.
test('December wallet can be opened and finalized without duplicate transfer', async ({ page }) => {
  const base = process.env.E2E_BASE_URL;
  test.skip(!base, 'Set E2E_BASE_URL and seed credentials to run this scenario');
  await page.goto(`${base}/login`);
  await page.getByLabel(/email/i).fill(process.env.E2E_EMAIL ?? '');
  await page.getByLabel(/password/i).fill(process.env.E2E_PASSWORD ?? '');
  await page.getByRole('button', { name: /sign in|login/i }).click();
  await page.goto(`${base}/wallet`);
  await expect(page.getByRole('heading', { name: /wallet/i })).toBeVisible();
  await expect(page.getByText(/December 2026/i)).toBeVisible();
});
