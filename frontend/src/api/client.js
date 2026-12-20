const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { body, headers = {}, ...restOptions } = options;
  const isFormData = body instanceof FormData;

  const config = {
    credentials: 'include',
    ...restOptions,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
  };

  if (body !== undefined) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
  }));

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || 'Request failed',
      response.status,
      payload.errors || {}
    );
  }

  return payload.data ?? payload;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
