import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clinicRequest } from './clinicApi';
import { currentIdToken } from './cognito';

vi.mock('./cognito', () => ({ currentIdToken: vi.fn() }));

beforeEach(() => {
  vi.mocked(currentIdToken).mockResolvedValue('token');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('clinicRequest', () => {
  it('attaches a timeout signal to every request', async () => {
    const fetchMock = vi.fn<typeof fetch>(() => new Promise<Response>(() => undefined));
    vi.stubGlobal('fetch', fetchMock);

    void clinicRequest('/clinics/mine');

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});
