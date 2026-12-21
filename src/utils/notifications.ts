import type {PrayerKey} from '../types';

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export const ADHAN_BANNERS: Record<'fajr' | 'dhuhr' | 'maghrib', string> = {
  fajr: '/notif-fajr.jpg',
  dhuhr: '/notif-dhuhr.jpg',
  maghrib: '/notif-maghrib.jpg',
};

export function getAdhanBannerForPrayer(prayerKey?: PrayerKey): string {
  if (prayerKey === 'fajr' || prayerKey === 'sunrise') {
    return ADHAN_BANNERS.fajr;
  }
  if (prayerKey === 'dhuhr' || prayerKey === 'asr') {
    return ADHAN_BANNERS.dhuhr;
  }
  return ADHAN_BANNERS.maghrib;
}

export function isInsideEmbeddedFrame(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export interface AdhanNotificationPayload {
  title: string;
  body: string;
  tag: string;
  prayerKey?: PrayerKey;
}

interface ExtendedNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  vibrate?: number[];
  image?: string;
  actions?: Array<{action: string; title: string}>;
}

/**
 * Displays a native OS notification with the Haqibat Al-Mu'min emblem, monochrome status-bar
 * badge, and a prayer-specific banner image (Fajr dawn, Dhuhr midday, Maghrib twilight).
 * Uses ServiceWorkerRegistration.showNotification() first because Chrome on Android
 * requires it (new Notification() throws Illegal constructor on Android).
 */
export async function showAdhanNotification(
  payload: AdhanNotificationPayload
): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') {
    return false;
  }

  const bannerImage = getAdhanBannerForPrayer(payload.prayerKey);

  const options: ExtendedNotificationOptions = {
    body: payload.body,
    icon: '/pwa-192x192.png',
    badge: '/badge-96x96.png',
    image: bannerImage,
    dir: 'rtl',
    lang: 'ar',
    tag: payload.tag,
    renotify: true,
    requireInteraction: true,
    vibrate: [250, 120, 250, 120, 400],
    actions: [
      {action: 'stop', title: 'إيقاف الأذان'},
      {action: 'open', title: 'فتح التطبيق'},
    ],
    data: {
      prayerKey: payload.prayerKey,
      url: '/',
    },
  };

  if ('serviceWorker' in navigator) {
    try {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await Promise.race<ServiceWorkerRegistration | undefined>([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) => window.setTimeout(() => resolve(undefined), 1500)),
        ]);
      }
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(payload.title, options);
        return true;
      }
    } catch {
      // fallback below
    }
  }

  try {
    // Desktop fallback when service worker is unavailable
    new Notification(payload.title, {
      body: payload.body,
      icon: '/pwa-192x192.png',
      badge: '/badge-96x96.png',
      dir: 'rtl',
      lang: 'ar',
      tag: payload.tag,
      requireInteraction: true,
    });
    return true;
  } catch {
    return false;
  }
}

export const PERSISTENT_TIMES_TAG = 'haqibat-persistent-times';

export interface PersistentTimesPayload {
  cityName: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  maghrib: string;
  labels?: {
    fajr?: string;
    sunrise?: string;
    dhuhr?: string;
    maghrib?: string;
  };
}

interface PersistentNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  silent?: boolean;
  actions?: Array<{action: string; title: string}>;
}

/**
 * Pins or silently updates the persistent 4-column prayer times bar in the phone's
 * notification shade (الصبح | الشروق | الظهر | المغرب), matching Haqibat Al-Mu'min.
 */
export async function showPersistentTimesNotification(
  payload: PersistentTimesPayload
): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') {
    return false;
  }

  const fajrLabel = payload.labels?.fajr?.trim() || 'الصبح';
  const sunriseLabel = payload.labels?.sunrise?.trim() || 'الشروق';
  const dhuhrLabel = payload.labels?.dhuhr?.trim() || 'الظهر';
  const maghribLabel = payload.labels?.maghrib?.trim() || 'المغرب';

  const title = `حقيبة المؤمن · ${payload.cityName}`;
  const body = `${fajrLabel} ${payload.fajr} | ${sunriseLabel} ${payload.sunrise} | ${dhuhrLabel} ${payload.dhuhr} | ${maghribLabel} ${payload.maghrib}`;

  const options: PersistentNotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/badge-96x96.png',
    dir: 'rtl',
    lang: 'ar',
    tag: PERSISTENT_TIMES_TAG,
    renotify: false,
    silent: true,
    requireInteraction: true,
    actions: [{action: 'open', title: 'فتح المواقيت'}],
    data: {url: '/', keepPinned: true},
  };

  if ('serviceWorker' in navigator) {
    try {
      let reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await Promise.race<ServiceWorkerRegistration | undefined>([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) => window.setTimeout(() => resolve(undefined), 1500)),
        ]);
      }
      if (reg && typeof reg.showNotification === 'function') {
        reg.active?.postMessage({type: 'ENABLE_PINNED_TIMES'});
        await reg.showNotification(title, options);
        return true;
      }
    } catch {
      // fallback below
    }
  }

  try {
    new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      badge: '/badge-96x96.png',
      dir: 'rtl',
      lang: 'ar',
      tag: PERSISTENT_TIMES_TAG,
      silent: true,
      requireInteraction: true,
    });
    return true;
  } catch {
    return false;
  }
}

export async function closePersistentTimesNotification(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return;
    reg.active?.postMessage({type: 'DISABLE_PINNED_TIMES'});
    if (typeof reg.getNotifications !== 'function') return;
    const list = await reg.getNotifications({tag: PERSISTENT_TIMES_TAG});
    for (const n of list) {
      n.close();
    }
  } catch {
    // ignore
  }
}

