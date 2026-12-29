import { describe, expect, it } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { normalizeApiError } from './error-handler';

describe('normalizeApiError', () => {
  it('returns friendly backend message and field errors', () => {
    const err = new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        success: false,
        message: 'Please check the information you entered.',
        errors: { title: 'Please enter a title for your blog.' },
      },
    });

    const normalized = normalizeApiError(err);
    expect(normalized.message).toBe('Please check the information you entered.');
    expect(normalized.fieldErrors?.title).toBe('Please enter a title for your blog.');
  });

  it('returns friendly network error message when no response exists', () => {
    const err = new AxiosError('Network Error');
    const normalized = normalizeApiError(err);
    expect(normalized.message).toContain('unable to reach the server');
  });
});
