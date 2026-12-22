export const COVER_COUNT = 13;

export function coverNumber(position: number): number {
  return (position % COVER_COUNT) + 1;
}
