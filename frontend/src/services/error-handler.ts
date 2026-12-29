import axios from 'axios';
import type { ApiErrorResponse, AppError } from '../types/api';

const FALLBACK_ERROR_MESSAGE =
  'Something went wrong while completing your request. Please try again.';

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: 'Please check the information you entered and try again.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: "Sorry, we couldn't find what you were looking for.",
  409: 'This item already exists. Please use a different value.',
  422: 'Please check the information you entered.',
  500: 'Something went wrong on our end. Please try again in a moment.',
};

export function normalizeApiError(error: unknown): AppError {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) {
      return {
        message:
          'We are unable to reach the server right now. Please check your connection and try again.',
      };
    }

    const { status, data } = error.response;
    const message =
      (data && typeof data.message === 'string' && data.message.trim()) ||
      STATUS_FALLBACK_MESSAGES[status] ||
      FALLBACK_ERROR_MESSAGE;

    return {
      message,
      statusCode: status,
      fieldErrors: data?.errors,
    };
  }

  if (error instanceof Error && error.message) {
    return { message: error.message };
  }

  return { message: FALLBACK_ERROR_MESSAGE };
}
