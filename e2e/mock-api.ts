import type { Page } from '@playwright/test';

function createUser(index: number) {
  const pictureUrl = (size: string) =>
    `https://randomuser.me/api/portraits/${size}/men/${index % 100}.jpg`;

  return {
    name: { first: `First${index}`, last: `Last${index}` },
    email: `user${index}@example.com`,
    picture: {
      large: pictureUrl('large'),
      medium: pictureUrl('med'),
      thumbnail: pictureUrl('thumb'),
    },
    id: { name: 'ID', value: String(index) },
  };
}

const latencyMs = 100;

export async function mockApi(page: Page) {
  const requestedPortions: number[] = [];
  const failingPortions = new Set<number>();

  await page.route(/randomuser\.me\/api\/portraits\//, (route) =>
    route.fulfill({ path: 'e2e/portrait.jpg' }),
  );

  await page.route(/randomuser\.me\/api\/?\?/, async (route) => {
    const url = new URL(route.request().url());
    const portion = Number(url.searchParams.get('page'));
    const size = Number(url.searchParams.get('results'));
    requestedPortions.push(portion);
    await new Promise((resolve) => setTimeout(resolve, latencyMs));

    if (failingPortions.has(portion)) {
      return route.fulfill({ status: 500, body: 'Internal Server Error' });
    }

    const first = (portion - 1) * size;
    const results = Array.from({ length: size }, (_, offset) => createUser(first + offset));
    return route.fulfill({
      json: { results, info: { seed: 'abc', results: size, page: portion } },
    });
  });

  return {
    requestedPortions,
    failPortion: (portion: number) => failingPortions.add(portion),
    recover: () => {
      failingPortions.clear();
    },
  };
}
