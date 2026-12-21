import type {AppSettings} from '../types';
import {getPrayerLabel} from './prayerTimes';

interface HaqibatAndroidBridge {
  syncConfig: (json: string) => void;
}

declare global {
  interface Window {
    HaqibatAndroid?: HaqibatAndroidBridge;
  }
}

/**
 * Syncs prayer settings, offsets, custom names, and persistent bar preference
 * to the native Android APK shell when running inside HaqibatAlMumin.apk.
 * Safe no-op in regular web browsers / PWAs.
 */
export function syncSettingsToAndroid(settings: AppSettings): void {
  if (typeof window === 'undefined' || !window.HaqibatAndroid) {
    return;
  }
  try {
    const payload = {
      cityName: settings.city.name,
      latitude: settings.city.latitude,
      longitude: settings.city.longitude,
      timezone: settings.city.timezone,
      method: settings.method,
      customFajrAngle: settings.customAngles.fajr,
      customMaghribAngle: settings.customAngles.maghrib,
      customIshaAngle: settings.customAngles.isha,
      offsetFajr: settings.prayerOffsets.fajr ?? 0,
      offsetSunrise: settings.prayerOffsets.sunrise ?? 0,
      offsetDhuhr: settings.prayerOffsets.dhuhr ?? 0,
      offsetMaghrib: settings.prayerOffsets.maghrib ?? 0,
      alertFajr: Boolean(settings.prayerAlerts.fajr),
      alertSunrise: Boolean(settings.prayerAlerts.sunrise),
      alertDhuhr: Boolean(settings.prayerAlerts.dhuhr),
      alertMaghrib: Boolean(settings.prayerAlerts.maghrib),
      labelFajr: getPrayerLabel('fajr', settings.customPrayerLabels, true),
      labelSunrise: getPrayerLabel('sunrise', settings.customPrayerLabels, true),
      labelDhuhr: getPrayerLabel('dhuhr', settings.customPrayerLabels, true),
      labelMaghrib: getPrayerLabel('maghrib', settings.customPrayerLabels, true),
      playAdhanAudio: Boolean(settings.playAdhanAudio),
      useArabicDigits: settings.numerals === 'arabic-indic',
      persistentBarEnabled: settings.showPersistentTimesNotif !== false,
    };
    window.HaqibatAndroid.syncConfig(JSON.stringify(payload));
  } catch {
    // ignore bridge errors
  }
}
