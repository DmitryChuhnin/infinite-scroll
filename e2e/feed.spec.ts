import { expect, test } from '@playwright/test';
import { errorMessages } from '../src/api/users';
import { cardName, cards, scrollToEnd } from './feed';
import { mockApi } from './mock-api';

test('shows the first portion of users', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  await expect(cards(page)).toHaveCount(40);
  await expect(cardName(page, 0)).toHaveText('First0 Last0');
});

test('loads the next portion when the user scrolls to the end', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(cards(page)).toHaveCount(40);

  await scrollToEnd(page);

  await expect(cards(page)).toHaveCount(80);
  await expect(cardName(page, 79)).toHaveText('First79 Last79');
});

test('fills a window that is taller than one portion', async ({ page }) => {
  await page.setViewportSize({ width: 2880, height: 1550 });
  const api = await mockApi(page);
  await page.goto('/');

  await expect.poll(() => api.requestedPortions).toEqual([1, 2, 3]);
  await expect(cards(page)).toHaveCount(120);
});

test('offers a retry when the first portion fails', async ({ page }) => {
  const api = await mockApi(page);
  api.failPortion(1);
  await page.goto('/');

  await expect(page.getByRole('alert')).toContainText(errorMessages.server);
  await expect(cards(page)).toHaveCount(0);

  api.recover();
  await page.getByRole('button', { name: 'Try again' }).click();

  await expect(cards(page)).toHaveCount(40);
  await expect(page.getByRole('alert')).toBeHidden();
});

test('offers a retry when a later portion fails', async ({ page }) => {
  const api = await mockApi(page);
  api.failPortion(2);
  await page.goto('/');
  await expect(cards(page)).toHaveCount(40);

  await scrollToEnd(page);
  await expect(page.getByRole('alert')).toContainText(errorMessages.server);
  expect(api.requestedPortions).toEqual([1, 2]);

  api.recover();
  await page.getByRole('button', { name: 'Try again' }).click();

  await expect(cards(page)).toHaveCount(80);
});

test('lowers the cards in even columns', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  await expect(cards(page).nth(0)).toHaveCSS('top', '0px');
  await expect(cards(page).nth(1)).toHaveCSS('top', '48px');
  await expect(cards(page).nth(2)).toHaveCSS('top', '0px');
  await expect(cards(page).nth(3)).toHaveCSS('top', '48px');
});

test('does not move cards with animation when the user prefers reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mockApi(page);
  await page.goto('/');

  await expect(cards(page).first()).toHaveCSS('transition-duration', '0s');
});

test('logs no errors while the feed grows', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await mockApi(page);
  await page.goto('/');

  await expect(cards(page)).toHaveCount(40);
  await scrollToEnd(page);
  await expect(cards(page)).toHaveCount(80);

  expect(errors).toEqual([]);
});
