import { afterEach, describe, expect, it, vi } from 'vitest';
import { api, apiBaseUrl } from './api';

describe('apiBaseUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses the configured API URL and removes trailing slashes', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.com/api///');

    expect(apiBaseUrl()).toBe('https://api.example.com/api');
  });

  it('fails explicitly when the API URL is not configured', () => {
    vi.stubEnv('VITE_API_BASE_URL', '');

    expect(() => apiBaseUrl()).toThrow('La URL de la API no está configurada para este ambiente.');
  });
});

describe('api requests', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('attaches a timeout signal to every request', async () => {
    const fetchMock = vi.fn<typeof fetch>(() => new Promise<Response>(() => undefined));
    vi.stubGlobal('fetch', fetchMock);

    void api.clinics();

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('explains a timeout instead of a connection failure', async () => {
    const feedback = vi.fn();
    window.addEventListener('dentalconnect:feedback', feedback);
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockRejectedValue(new DOMException('', 'TimeoutError')),
    );

    try {
      await expect(api.clinics()).rejects.toBeInstanceOf(DOMException);
      expect(feedback.mock.calls[0]?.[0].detail.title).toBe('El servicio tardó demasiado');
    } finally {
      window.removeEventListener('dentalconnect:feedback', feedback);
    }
  });

  it('does not invent a success toast for mutations', async () => {
    const feedback = vi.fn();
    window.addEventListener('dentalconnect:feedback', feedback);
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(
        async () => ({ ok: true, status: 200, json: async () => ({}) }) as Response,
      ),
    );

    try {
      await api.markNotificationRead('notice-1');
      expect(feedback).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('dentalconnect:feedback', feedback);
    }
  });
});
