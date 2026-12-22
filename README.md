# Findly

Findly is a feed of user cards. It loads the next cards before you reach the end of the page. The app uses Vue 3 and TypeScript and receives the users from [randomuser.me](https://randomuser.me).

## Run the app

You need Node.js 26 or later.

```bash
npm ci
npm run dev
```

Open http://localhost:4040.

The end-to-end tests and the benchmark use Chromium from Playwright. Install it once:

```bash
npx playwright install chromium
```

## Scripts

| Script                   | Action                                                              |
| ------------------------ | ------------------------------------------------------------------- |
| `npm run dev`            | Starts the development server.                                      |
| `npm run build`          | Checks the types and builds the app into `dist`.                    |
| `npm run preview`        | Serves the build from `dist`.                                       |
| `npm run check`          | Runs all checks, but not the end-to-end tests.                      |
| `npm test`               | Runs the unit tests.                                                |
| `npm run test:e2e`       | Builds the app and runs the end-to-end tests.                       |
| `npm run bench`          | Measures the build in `dist`. Refer to [Performance](#performance). |
| `npm run lint:fix`       | Corrects the script errors that ESLint can correct.                 |
| `npm run lint:style:fix` | Corrects the style errors that Stylelint can correct.               |
| `npm run format`         | Formats all files with Prettier.                                    |

## How it works

The app requests 40 users at a time. A fixed seed gives the same users in the same order on each visit.

An `IntersectionObserver` watches the status element below the list. When the distance from this element to the bottom of the window is less than one window height, the app loads the next 40 users.

The observer reports only a change of visibility. After each load, the app tells the observer to watch the element again. This makes sure that the app continues to load when the element stays visible, for example in a tall window.

If a request fails, the feed stops and shows the error and a "Try again" button.

The position of a card in the feed sets its paper cover. There are 13 covers and a maximum of 11 columns, so adjacent cards never have the same cover.

The cards in even columns are lower than the other cards. A class sets this offset, so Vue does not render the old cards again when new cards arrive. The offset uses the `top` property, not a transform. With a transform, the browser prepares each lowered card for the compositor, and each new portion takes more time.

## Project structure

| Path                                   | Contents                                                      |
| -------------------------------------- | ------------------------------------------------------------- |
| `src/api/users.ts`                     | Requests 40 users and converts them into card data.           |
| `src/components/UserFeed.vue`          | The list, the load status and the retry button.               |
| `src/components/UserCard.vue`          | One card. The email button copies the email.                  |
| `src/composables/useInfiniteScroll.ts` | Calls the load function when the end of the list is near.     |
| `src/composables/useColumnCount.ts`    | Reads the number of grid columns.                             |
| `src/covers.ts`                        | Selects the cover of a card.                                  |
| `src/announcer.ts`                     | Sends status messages to screen readers.                      |
| `src/assets/`                          | Covers, icons and the font.                                   |
| `e2e/`                                 | End-to-end tests. They use generated users, not the real API. |
| `bench/run.ts`                         | The performance measurement.                                  |

## Performance

`npm run bench` measures the build in `dist`. Run `npm run build` before the benchmark. The benchmark replaces the API with generated users, makes the CPU 4 times slower and uses a slow 4G network. Then it grows the feed to 2000 cards and scrolls the feed. To set a different number of cards, add `-- --cards 5000`. To measure a different build, add `-- --dist <folder>`.

The table compares the app before this rework with the current version. The values are medians of 3 runs on an Apple M4 in Chromium 161.

| Metric                                      | 2000 cards, before | 2000 cards, now | 5000 cards, before | 5000 cards, now |
| ------------------------------------------- | -----------------: | --------------: | -----------------: | --------------: |
| Main thread time to grow the feed, ms       |               6937 |            3081 |             29 769 |          10 282 |
| Layout time to grow the feed, ms            |                934 |             581 |               4057 |            2436 |
| Time to show one portion, ms                |                116 |              46 |                249 |              65 |
| Frames slower than 17.5 ms in the scroll, % |                0.2 |               0 |                5.8 |             0.3 |
| DOM elements                                |             12 035 |            8025 |             30 035 |          20 025 |
| JS heap after garbage collection, MB        |               12.7 |             9.4 |               28.1 |            20.1 |

| Metric                       | Before |  Now |
| ---------------------------- | -----: | ---: |
| Largest contentful paint, ms |   1300 | 1084 |
| Cumulative layout shift      |  0.207 |    0 |
| JavaScript, gzip, kB         |   36.5 | 27.5 |

"Time to show one portion" is the time from the API response to the end of the next frame. The value is the median of the last 10 portions.

## License

The code has the [MIT license](LICENSE). The font has the [SIL Open Font License](public/fonts/OFL.txt).
