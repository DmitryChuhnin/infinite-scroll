import { expect, test } from '@playwright/test';
import { cards } from './feed';
import { mockApi } from './mock-api';

test('copies an email with the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await mockApi(page);
  await page.goto('/');
  const email = cards(page).first().getByRole('button', { name: 'Copy email user0@example.com' });

  await expect(email).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(email).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(email).toHaveText('Copied');
  await expect(page.getByRole('status')).toContainText('Email copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('user0@example.com');
  await expect(email).toHaveText('user0@example.com');
});
