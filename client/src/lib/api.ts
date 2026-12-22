const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  readonly status: number;
  readonly responseBody: unknown;

  constructor(
    message: string,
    status: number,
    responseBody: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.responseBody = responseBody;
  }
}

export class UnauthorizedApiError extends ApiError {
  constructor(message: string, responseBody: unknown) {
    super(message, 401, responseBody);
    this.name = 'UnauthorizedApiError';
  }
}

export class ForbiddenApiError extends ApiError {
  constructor(message: string, responseBody: unknown) {
    super(message, 403, responseBody);
    this.name = 'ForbiddenApiError';
  }
}

type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  skipUnauthorizedHandler?: boolean;
};

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (typeof body !== 'object' || body === null || !('message' in body)) {
    return fallback;
  }

  const message = body.message;

  if (typeof message === 'string') {
    return message;
  }

  if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
    return message.join(' ');
  }

  return fallback;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const hasBody = options.body !== undefined;

  if (hasBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    credentials: options.credentials ?? 'include',
    headers,
  });

  let responseBody: unknown;

  if (response.status !== 204) {
    const contentType = response.headers.get('content-type') ?? '';
    responseBody = contentType.includes('application/json')
      ? await response.json()
      : await response.text();
  }

  if (!response.ok) {
    const message = getErrorMessage(responseBody, response.statusText || 'Request failed');

    if (response.status === 401) {
      if (!options.skipUnauthorizedHandler && unauthorizedHandler) {
        unauthorizedHandler();
      }
      throw new UnauthorizedApiError(message, responseBody);
    }

    if (response.status === 403) {
      throw new ForbiddenApiError(message, responseBody);
    }

    throw new ApiError(message, response.status, responseBody);
  }

  return responseBody as T;
}
