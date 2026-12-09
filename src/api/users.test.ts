import { afterEach, describe, expect, it, vi } from 'vitest';
import { errorMessages, fetchUsers, PORTION_SIZE } from './users';

const apiUser = (first: string) => ({
  name: { first, last: 'Doe' },
  email: `${first.toLowerCase()}.doe@example.com`,
  picture: { large: `https://example.com/${first}.jpg` },
});

const mockFetch = (implementation: () => Promise<Response>) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(implementation);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchUsers', () => {
  it('requests one portion with a fixed seed and only the fields the card shows', async () => {
    const fetch = mockFetch(() => Promise.resolve(Response.json({ results: [] })));

    await fetchUsers(3);

    const url = fetch.mock.calls[0]?.[0] as URL;
    expect(url.origin + url.pathname).toBe('https://randomuser.me/api/');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      page: '3',
      results: String(PORTION_SIZE),
      seed: 'abc',
      inc: 'name,email,picture',
    });
  });

  it('maps users to cards with ids that stay unique across portions', async () => {
    mockFetch(() => Promise.resolve(Response.json({ results: [apiUser('Ann'), apiUser('Bob')] })));

    const users = await fetchUsers(2);

    expect(users).toEqual([
      {
        id: '2-0',
        name: 'Ann Doe',
        email: 'ann.doe@example.com',
        photoUrl: 'https://example.com/Ann.jpg',
      },
      {
        id: '2-1',
        name: 'Bob Doe',
        email: 'bob.doe@example.com',
        photoUrl: 'https://example.com/Bob.jpg',
      },
    ]);
  });

  it.each([
    ['the rate limit', new Response(null, { status: 429 }), errorMessages.rateLimit],
    ['a server error', new Response(null, { status: 503 }), errorMessages.server],
    ['a body that is not JSON', new Response('<html>'), errorMessages.format],
    ['a body without results', Response.json({ error: 'Uh oh' }), errorMessages.format],
    [
      'a user with missing fields',
      Response.json({ results: [{ name: {} }] }),
      errorMessages.format,
    ],
  ])('explains %s', async (_, response, message) => {
    mockFetch(() => Promise.resolve(response));

    await expect(fetchUsers(1)).rejects.toThrow(message);
  });

  it('explains a lost connection', async () => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));

    await expect(fetchUsers(1)).rejects.toThrow(errorMessages.network);
  });

  it('explains a timeout before the response', async () => {
    mockFetch(() => Promise.reject(new DOMException('Timed out', 'TimeoutError')));

    await expect(fetchUsers(1)).rejects.toThrow(errorMessages.timeout);
  });

  it('explains a timeout while the body downloads', async () => {
    const stalledBody = new ReadableStream({
      start(controller) {
        controller.error(new DOMException('Timed out', 'TimeoutError'));
      },
    });
    mockFetch(() => Promise.resolve(new Response(stalledBody)));

    await expect(fetchUsers(1)).rejects.toThrow(errorMessages.timeout);
  });

  it('passes a timeout signal to fetch', async () => {
    const fetch = mockFetch(() => Promise.resolve(Response.json({ results: [] })));

    await fetchUsers(1);

    expect(fetch.mock.calls[0]?.[1]?.signal).toBeInstanceOf(AbortSignal);
  });
});
