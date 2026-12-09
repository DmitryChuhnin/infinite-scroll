export interface User {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
}

interface ApiUser {
  name: { first: string; last: string };
  email: string;
  picture: { large: string };
}

export const PORTION_SIZE = 40;

const API_URL = 'https://randomuser.me/api/';
const SEED = 'abc';
const TIMEOUT_MS = 10_000;

export const errorMessages = {
  network: 'Cannot connect to the server. Check your connection.',
  timeout: 'The server did not answer in time.',
  rateLimit: 'Too many requests. Wait a minute and try again.',
  server: 'The server cannot send users now.',
  format: 'The server sent data in an unknown format.',
};

export class UsersApiError extends Error {
  override name = 'UsersApiError';
}

export async function fetchUsers(portion: number): Promise<User[]> {
  try {
    const response = await fetch(portionUrl(portion), { signal: AbortSignal.timeout(TIMEOUT_MS) });

    if (!response.ok) {
      const message = response.status === 429 ? errorMessages.rateLimit : errorMessages.server;
      throw new UsersApiError(message);
    }

    const body: unknown = await response.json();
    if (!isUsersResponse(body)) throw new UsersApiError(errorMessages.format);

    return body.results.map((user, index) => ({
      id: `${portion}-${index}`,
      name: `${user.name.first} ${user.name.last}`,
      email: user.email,
      photoUrl: user.picture.large,
    }));
  } catch (error) {
    throw toUsersApiError(error);
  }
}

function portionUrl(portion: number): URL {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    page: String(portion),
    results: String(PORTION_SIZE),
    seed: SEED,
    inc: 'name,email,picture',
  }).toString();
  return url;
}

function toUsersApiError(error: unknown): UsersApiError {
  if (error instanceof UsersApiError) return error;
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return new UsersApiError(errorMessages.timeout, { cause: error });
  }
  if (error instanceof SyntaxError) {
    return new UsersApiError(errorMessages.format, { cause: error });
  }
  return new UsersApiError(errorMessages.network, { cause: error });
}

function isUsersResponse(body: unknown): body is { results: ApiUser[] } {
  return isRecord(body) && Array.isArray(body.results) && body.results.every(isApiUser);
}

function isApiUser(user: unknown): user is ApiUser {
  return (
    isRecord(user) &&
    isRecord(user.name) &&
    typeof user.name.first === 'string' &&
    typeof user.name.last === 'string' &&
    typeof user.email === 'string' &&
    isRecord(user.picture) &&
    typeof user.picture.large === 'string'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
