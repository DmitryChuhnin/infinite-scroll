import { describe, expect, it } from 'vitest';
import { COVER_COUNT, coverNumber } from './covers';

const positions = Array.from({ length: 200 }, (_, position) => position);

function neighbors(position: number, columns: number) {
  const column = position % columns;
  return [
    column < columns - 1 ? position + 1 : undefined,
    position + columns,
    column > 0 ? position + columns - 1 : undefined,
    column < columns - 1 ? position + columns + 1 : undefined,
  ].filter((neighbor) => neighbor !== undefined);
}

describe('coverNumber', () => {
  it('gives a cover from 1 to the number of covers', () => {
    for (const position of positions) {
      expect(coverNumber(position)).toBeGreaterThanOrEqual(1);
      expect(coverNumber(position)).toBeLessThanOrEqual(COVER_COUNT);
    }
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])(
    'gives different covers to neighbor cards in %i columns',
    (columns) => {
      for (const position of positions) {
        for (const neighbor of neighbors(position, columns)) {
          expect(coverNumber(neighbor)).not.toBe(coverNumber(position));
        }
      }
    },
  );
});
