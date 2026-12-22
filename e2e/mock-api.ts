import type { Page } from '@playwright/test';

const defaultEmail = (index: number) => `user${index}@example.com`;

function createUser(index: number, email: (index: number) => string) {
  const pictureUrl = (size: string) =>
    `https://randomuser.me/api/portraits/${size}/men/${index % 100}.jpg`;

  return {
    name: { first: `First${index}`, last: `Last${index}` },
    email: email(index),
    picture: {
      large: pictureUrl('large'),
      medium: pictureUrl('med'),
      thumbnail: pictureUrl('thumb'),
    },
    id: { name: 'ID', value: String(index) },
  };
}

const latencyMs = 100;

export async function mockApi(page: Page, { email = defaultEmail, lastPortion = Infinity } = {}) {
  const requestedPortions: number[] = [];
  const failingPortions = new Set<number>();
  let answersReleased = Promise.resolve();

  await page.route(/randomuser\.me\/api\/portraits\//, (route) =>
    route.fulfill({ path: 'e2e/portrait.jpg' }),
  );

  await page.route(/randomuser\.me\/api\/?\?/, async (route) => {
    const url = new URL(route.request().url());
    const portion = Number(url.searchParams.get('page'));
    const size = Number(url.searchParams.get('results'));
    requestedPortions.push(portion);
    await new Promise((resolve) => setTimeout(resolve, latencyMs));
    await answersReleased;

    if (failingPortions.has(portion)) {
      return route.fulfill({ status: 500, body: 'Internal Server Error' });
    }

    const first = (portion - 1) * size;
    const count = portion > lastPortion ? 0 : size;
    const results = Array.from({ length: count }, (_, offset) => createUser(first + offset, email));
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
    holdAnswers: () => {
      const { promise, resolve }: PromiseWithResolvers<void> = Promise.withResolvers();
      answersReleased = promise;
      return resolve;
    },
  };
}
