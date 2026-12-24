import { expect, type Page } from '@playwright/test';

export const fillRange = async (page: Page, from: string, to: string) => {
  await page.locator('#date_from').fill(from);
  await page.locator('#date_to').fill(to);
};

// Values typed before React hydrates are discarded, which always happens on the slower dev server.
// Only a hydrated selector disables Apply for an inverted range, so retry until it does.
export const waitForHydration = async (page: Page) => {
  await expect(async () => {
    await fillRange(page, '2026-03-10T00:00', '2026-03-07T23:59');
    await expect(page.getByRole('button', { name: 'Apply', exact: true })).toBeDisabled({ timeout: 500 });
  }).toPass({ timeout: 20000 });
};
