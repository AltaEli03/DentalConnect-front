import { api } from './api';

export async function unsubscribeCurrentDevice() {
  if (!('serviceWorker' in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration('/sw.js');
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return;
  try {
    await api.removePushSubscription(subscription.endpoint);
  } finally {
    await subscription.unsubscribe().catch(() => undefined);
  }
}
