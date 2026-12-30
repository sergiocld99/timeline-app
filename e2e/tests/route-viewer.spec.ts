import { test, expect, type Page } from '@playwright/test';

const DATE_FROM = '#date_from';

// Needs a stats service and a database with at least one repeated route.
const openFirstRoute = async (page: Page, dashboardUrl = '/en') => {
  await page.goto(dashboardUrl);
  await expect(page.getByText('Most frequent routes')).toBeVisible();
  const link = page.locator('a[href*="/travels/between/"]').first();
  await expect(link).toBeVisible({ timeout: 15_000 });
  const count = Number(await link.locator('xpath=following-sibling::span').textContent());
  await link.click();
  await page.waitForURL('**/travels/between/**');
  return count;
};

test('a dashboard route opens its travels with the same total', async ({ page }) => {
  const count = await openFirstRoute(page);
  const cards = page.getByRole('group', { name: 'Direction' }).getByRole('button');
  const total = async (index: number) => Number((await cards.nth(index).innerText()).match(/(\d+) travels?/)?.[1]);

  await expect.poll(() => total(0), { timeout: 15_000 }).toBe(count);
  expect(await total(1) + await total(2)).toBe(count);
});

test('visiting a route does not change the dates of the Travels page', async ({ page }) => {
  await page.goto('/en/travels');
  const initial = await page.locator(DATE_FROM).inputValue();

  await openFirstRoute(page);
  await expect(page.locator(DATE_FROM)).not.toHaveValue(initial);

  await page.getByRole('link', { name: 'Travels', exact: true }).first().click();
  await page.waitForURL(/\/en\/travels$/);
  await expect(page.locator(DATE_FROM)).toHaveValue(initial);
});

test('going back to the dashboard keeps its chosen dates', async ({ page }) => {
  await openFirstRoute(page, '/en?from=2026-03-01&to=2026-11-30');

  await page.getByRole('main').getByRole('link').first().click();
  await expect(page).toHaveURL(/\/en\?from=2026-03-01&to=2026-11-30$/);
  await expect(page.getByText('Most frequent routes')).toBeVisible();
});
