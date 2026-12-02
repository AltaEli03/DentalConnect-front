import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unsubscribeCurrentDevice } from './push';
import { api } from './api';

vi.mock('./api', () => ({ api: { removePushSubscription: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api.removePushSubscription).mockResolvedValue(undefined as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('unsubscribeCurrentDevice', () => {
  it('removes the server subscription and unsubscribes the browser', async () => {
    const subscription = {
      endpoint: 'https://fcm.googleapis.com/fcm/send/test-subscription',
      unsubscribe: vi.fn().mockResolvedValue(true),
    };
    const registration = { pushManager: { getSubscription: vi.fn().mockResolvedValue(subscription) } };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { getRegistration: vi.fn().mockResolvedValue(registration) },
    });

    await unsubscribeCurrentDevice();

    expect(api.removePushSubscription).toHaveBeenCalledWith(subscription.endpoint);
    expect(subscription.unsubscribe).toHaveBeenCalled();
  });

  it('does nothing when the browser has no push registration', async () => {
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { getRegistration: vi.fn().mockResolvedValue(undefined) },
    });

    await unsubscribeCurrentDevice();

    expect(api.removePushSubscription).not.toHaveBeenCalled();
  });
});
