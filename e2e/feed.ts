import type { Page } from '@playwright/test';

export const cards = (page: Page) => page.getByRole('heading', { level: 3 });

export const scrollToEnd = (page: Page) => page.keyboard.press('End');
