export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export type Request = <T>(path: string, options?: { method?: string; body?: unknown }) => Promise<T>;

/** One place for headers, JSON handling and error messages. */
export function createRequest(token?: string, onUnauthorized?: () => void): Request {
  return async <T>(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}) => {
    let response: Response;
    try {
      response = await fetch(`/api${path}`, {
        method,
        headers: {
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.');
    }

    if (response.status === 204) return undefined as T;
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && token) onUnauthorized?.();
      throw new ApiError(response.status, payload?.error ?? 'Something went wrong');
    }
    return payload as T;
  };
}
