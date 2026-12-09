import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { chromium, type Browser, type CDPSession, type Page } from '@playwright/test';
import { preview } from 'vite';
import { mockApi } from '../e2e/mock-api.ts';

const { values } = parseArgs({
  options: {
    dist: { type: 'string', default: 'dist' },
    cards: { type: 'string', default: '2000' },
    runs: { type: 'string', default: '3' },
  },
});

if (!existsSync(values.dist)) {
  throw new Error(`The folder ${values.dist} does not exist. Run npm run build first.`);
}

const targetCards = Number(values.cards);
const runCount = Number(values.runs);
const cpuSlowdown = 4;
const slow4g = {
  offline: false,
  latency: 150,
  downloadThroughput: 204_800,
  uploadThroughput: 96_000,
};
const cardPhotos = 'img[src*="/portraits/"]';

interface PageRecords {
  layoutShift: number;
  largestPaint: number;
  responseEnds: number[];
  renderEnds: number[];
}

function recordPage() {
  const records: PageRecords = {
    layoutShift: 0,
    largestPaint: 0,
    responseEnds: [],
    renderEnds: [],
  };
  Object.assign(window, { records });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[]) {
      records.layoutShift += entry.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });

  new PerformanceObserver((list) => {
    records.largestPaint = list.getEntries().at(-1)?.startTime ?? 0;
  }).observe({ type: 'largest-contentful-paint', buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as PerformanceResourceTiming[]) {
      if (/randomuser\.me\/api\/?\?/.test(entry.name)) records.responseEnds.push(entry.responseEnd);
    }
  }).observe({ type: 'resource' });

  let frameRequested = false;
  new MutationObserver(() => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(() =>
      setTimeout(() => {
        records.renderEnds.push(performance.now());
        frameRequested = false;
      }),
    );
  }).observe(document, { childList: true, subtree: true });
}

const readRecords = (page: Page) =>
  page.evaluate(() => (window as unknown as { records: PageRecords }).records);

async function openPage(browser: Browser, url: string) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuSlowdown });
  await cdp.send('Network.emulateNetworkConditions', slow4g);
  await cdp.send('Performance.enable');
  await page.addInitScript(recordPage);
  await mockApi(page);
  await page.goto(url);
  return { page, cdp };
}

async function mainThreadMetrics(cdp: CDPSession) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  const value = (name: string) => metrics.find((metric) => metric.name === name)?.value ?? 0;
  return { task: value('TaskDuration') * 1000, layout: value('LayoutDuration') * 1000 };
}

function portionRenderTimes({ responseEnds, renderEnds }: PageRecords) {
  return responseEnds.flatMap((end) => {
    const renderEnd = renderEnds.find((time) => time > end);
    return renderEnd === undefined ? [] : [renderEnd - end];
  });
}

async function growFeed(page: Page) {
  const photos = page.locator(cardPhotos);
  while ((await photos.count()) < targetCards) {
    await page.evaluate(() => {
      scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    });
    await page.waitForTimeout(200);
  }
}

async function measureScrolling(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const step = 60;
        const lowest = document.documentElement.scrollHeight - 5 * innerHeight;
        const frameTimes: number[] = [];
        scrollTo({ top: 0, behavior: 'instant' });
        let direction = 1;
        let previous = performance.now();

        function nextFrame(now: number) {
          frameTimes.push(now - previous);
          previous = now;
          if (scrollY + step * direction > lowest || scrollY + step * direction < 0) {
            direction = -direction;
          }
          scrollBy(0, step * direction);
          if (frameTimes.length < 600) requestAnimationFrame(nextFrame);
          else {
            const measured = frameTimes.slice(1);
            resolve(measured.filter((time) => time > 17.5).length / measured.length);
          }
        }

        requestAnimationFrame(nextFrame);
      }),
  );
}

async function measureOnce(browser: Browser, url: string) {
  const { page, cdp } = await openPage(browser, url);
  await page.locator(cardPhotos).first().waitFor();
  await page.waitForTimeout(1000);
  const load = await readRecords(page);

  const before = await mainThreadMetrics(cdp);
  await growFeed(page);
  await page.waitForTimeout(1000);
  const after = await mainThreadMetrics(cdp);
  const renders = portionRenderTimes(await readRecords(page)).slice(-10);

  await cdp.send('HeapProfiler.collectGarbage');
  const { usedSize } = await cdp.send('Runtime.getHeapUsage');
  const domNodes = await page.evaluate(() => document.getElementsByTagName('*').length);
  const slowFrames = await measureScrolling(page);
  await page.close();

  return {
    'Largest contentful paint, ms': load.largestPaint,
    'Cumulative layout shift': load.layoutShift,
    'Main thread time to grow the feed, ms': after.task - before.task,
    'Layout time to grow the feed, ms': after.layout - before.layout,
    'Time to show one portion, ms': median(renders),
    'DOM elements': domNodes,
    'JS heap after garbage collection, MB': usedSize / 2 ** 20,
    'Frames slower than 17.5 ms in the scroll, %': slowFrames * 100,
  };
}

function median(numbers: number[]) {
  const sorted = numbers.toSorted((a, b) => a - b);
  const middle = sorted.length / 2;
  return Number.isInteger(middle)
    ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
    : (sorted[Math.floor(middle)] ?? 0);
}

const server = await preview({
  build: { outDir: values.dist },
  preview: { port: 4174, strictPort: true },
  logLevel: 'silent',
});
const browser = await chromium.launch();
const results = [];
for (let run = 1; run <= runCount; run++) {
  results.push(await measureOnce(browser, 'http://localhost:4174/'));
  console.error(`Run ${run} of ${runCount} done`);
}
await browser.close();
await server.close();

console.log(`${targetCards} cards, ${runCount} runs, CPU ${cpuSlowdown} times slower, medians:`);
for (const metric of Object.keys(results[0] ?? {}) as (keyof (typeof results)[number])[]) {
  const value = median(results.map((result) => result[metric]));
  const fractionDigits = metric === 'Cumulative layout shift' ? 3 : 1;
  console.log(`${metric}: ${value.toFixed(fractionDigits)}`);
}
