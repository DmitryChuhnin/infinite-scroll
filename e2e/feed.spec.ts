import { expect, test } from '@playwright/test';
import { cards, scrollToEnd } from './feed';
import { mockApi } from './mock-api';

test('shows the first portion of users', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');

  await expect(cards(page)).toHaveCount(40);
  await expect(cards(page).first()).toHaveText('First0 Last0');
});

test('loads the next portion when the user scrolls to the end', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(cards(page)).toHaveCount(40);

  await scrollToEnd(page);

  await expect(cards(page)).toHaveCount(80);
  await expect(cards(page).last()).toHaveText('First79 Last79');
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
