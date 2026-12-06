import { test, expect } from '@playwright/test';

// Fails the test on any uncaught page error or console error, except the
// expected network failures of the deliberately unconfigured backend.
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (/placeholder\.supabase|Failed to load resource|ERR_NAME_NOT_RESOLVED|Failed to fetch/.test(text)) return;
    errors.push(text);
  });
  return errors;
}

// Polls: the dashboard grid measures its width after mount, so it can overflow
// for a moment while it settles.
async function noHorizontalOverflow(page) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { timeout: 5000 })
    .toBeLessThanOrEqual(0);
}

test('landing page renders and links to the demo', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Stop juggling tabs');
  await noHorizontalOverflow(page);
  await page.getByRole('button', { name: /see it in action/i }).first().click();
  await expect(page).toHaveURL(/\/demo$/);
  expect(errors).toEqual([]);
});

test('demo dashboard shows its widgets', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/demo');
  await expect(page.getByText('Focus Timer').first()).toBeVisible();
  await expect(page.getByText('Calendar').first()).toBeVisible();
  await noHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test('theme toggle switches dark mode on the landing page', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const before = await html.getAttribute('class');
  await page.getByRole('button', { name: /switch to (dark|light) mode/i }).first().click();
  await expect.poll(async () => html.getAttribute('class')).not.toBe(before);
});

test('login form validates without contacting a backend', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/login');
  await expect(page.getByLabel(/email/i).first()).toBeVisible();
  await page.getByRole('button', { name: /^sign in$/i }).click();
  // Native or app validation keeps us on /login.
  await expect(page).toHaveURL(/\/login$/);
  expect(errors).toEqual([]);
});

test('unknown routes show the 404 page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist');
  await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible();
  await noHorizontalOverflow(page);
});

test('every control on the login page has an accessible name', async ({ page }) => {
  await page.goto('/login');
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('button, a[href], input, select, textarea')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        const name = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.textContent.trim()
          || el.getAttribute('title') || (el.labels && el.labels[0]?.textContent) || el.getAttribute('placeholder');
        return !name;
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  );
  expect(unnamed).toEqual([]);
});
