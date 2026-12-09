import axios from 'axios';

interface ApiErrorResponse {
  message?: unknown;
  errors?: Record<string, unknown>;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  if (!error.response) {
    return 'Unable to reach the server. Check your connection and try again.';
  }

  const response = error.response.data;
  if (typeof response?.message === 'string' && response.message.trim()) {
    return response.message;
  }

  if (error.response.status === 401) {
    return 'Your session has expired. Please sign in again.';
  }

  if (error.response.status === 403) {
    return 'You do not have permission to perform this action.';
  }

  return fallback;
}
