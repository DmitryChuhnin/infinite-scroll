import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { announce, announcement } from './announcer';

describe('announce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps a message when another one follows at once', () => {
    announce('First message.');
    vi.advanceTimersByTime(50);
    announce('Second message.');
    vi.advanceTimersByTime(100);

    expect(announcement.value).toBe('First message. Second message.');
  });

  it('empties the region before it repeats a message', () => {
    announce('First message.');
    vi.advanceTimersByTime(100);
    announce('First message.');
    expect(announcement.value).toBe('');

    vi.advanceTimersByTime(100);
    expect(announcement.value).toBe('First message.');
  });
});
