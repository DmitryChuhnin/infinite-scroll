import { expect, test } from '@playwright/test';
import { cards } from './feed';
import { mockApi } from './mock-api';

const longEmail = 'konstantin.konstantinopolsky.the.second@example.com';
const email = (index: number) => (index === 0 ? longEmail : `user${index}@example.com`);

test('copies a long email whole with the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await mockApi(page, { email });
  await page.goto('/');
  const copyButton = cards(page)
    .first()
    .getByRole('button', { name: `Copy email ${longEmail}` });

  await expect(copyButton).toBeVisible();
  await expect(copyButton).toHaveAttribute('title', longEmail);
  expect(await copyButton.evaluate((button) => button.scrollWidth > button.clientWidth)).toBe(true);
  await page.keyboard.press('Tab');
  await expect(copyButton).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('status')).toContainText('Email copied');
  await expect(copyButton).toHaveAttribute('title', 'Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(longEmail);
});

test('shows the check mark for 2.2 s after the last copy', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.resolve();
  });
  await mockApi(page);
  await page.goto('/');
  const copyButton = cards(page).first().getByRole('button');

  await copyButton.click();
  await expect(copyButton).toHaveAttribute('title', 'Copied');
  await page.clock.runFor(1500);
  await copyButton.click();
  await page.clock.runFor(1500);
  await expect(copyButton).toHaveAttribute('title', 'Copied');

  await page.clock.runFor(700);
  await expect(copyButton).toHaveAttribute('title', 'user0@example.com');
});

test('selects the whole email when the clipboard is not available', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('Denied'));
  });
  await mockApi(page, { email });
  await page.goto('/');

  const copyButton = cards(page)
    .first()
    .getByRole('button', { name: `Copy email ${longEmail}` });
  await copyButton.click();

  await expect(page.getByRole('status')).toContainText(
    'Cannot copy the email. The email is selected, copy it manually.',
  );
  await expect(page.getByText('Copy it manually.', { exact: true })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(longEmail);
  await page.keyboard.press('ControlOrMeta+C');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(longEmail);
  await copyButton.click({ trial: true, timeout: 1000 });
});

test('shows a placeholder when a photo does not load', async ({ page }) => {
  await mockApi(page);
  await page.route(/portraits\/\w+\/men\/0\.jpg$/, (route) => route.abort());
  await page.goto('/');

  const photo = cards(page).first().locator('img');
  await expect(photo).not.toHaveAttribute('src', /randomuser/);
  await expect
    .poll(() => photo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth))
    .toBeGreaterThan(0);
});
