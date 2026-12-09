import type { Page } from '@playwright/test';

export const cards = (page: Page) =>
  page.getByRole('list', { name: 'Users' }).getByRole('listitem');

export const cardName = (page: Page, index: number) => cards(page).nth(index).getByRole('heading');

export const scrollToEnd = (page: Page) => page.keyboard.press('End');
