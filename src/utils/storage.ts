import {CITIES, DEFAULT_CITY} from '../data/cities';
import type {AppSettings, CityLocation, DuaItem, TasbihState} from '../types';
import {getTodayKey} from './numerals';

const SETTINGS_KEY = 'haqibat_almumin_settings_v1';
const TASBIH_KEY = 'haqibat_almumin_tasbih_v1';
const CUSTOM_DUAS_KEY = 'haqibat_almumin_custom_duas_v1';
const CUSTOM_CITIES_KEY = 'haqibat_almumin_custom_cities_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  numerals: 'arabic-indic',
  method: 'iraq',
  prayerCalcVersion: 4,
  customAngles: {fajr: 18.0, maghrib: 4.0, isha: 14.0},
  prayerOffsets: {
    fajr: 0,
    sunrise: 1,
    dhuhr: 0,
    asr: 0,
    maghrib: -1,
    isha: 0,
  },
  customPrayerLabels: {},
  prayerAlerts: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  playAdhanAudio: true,
  showPersistentTimesNotif: false,
  adhanVolume: 0.75,
  selectedAdhanVoice: 'chime',
  adhanVoices: {},
  hasCustomAdhanAudio: false,
  customAdhanFileName: '',
  hijriOffset: -1,
  fontSizeScale: 1.15,
  tasbihVibration: true,
  tasbihSound: true,
  city: DEFAULT_CITY,
  eventReminders: {
    'ev-ashura': 2,
    'ev-arbaeen': 2,
    'ev-mid-shaban': 1,
    'ev-ghadir': 1,
  },
  customTexts: {},
  bookmarkedDuas: [],
  favoriteSayings: [],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const needsIraqMigration =
      !parsed.prayerCalcVersion || parsed.prayerCalcVersion < 2;
    const resolvedMethod =
      needsIraqMigration && (parsed.method === 'sistani' || parsed.method === 'tehran' || !parsed.method)
        ? 'iraq'
        : parsed.method && ['iraq', 'tehran', 'sistani', 'custom'].includes(parsed.method)
        ? parsed.method
        : 'iraq';
    const needsV4Calibration = !parsed.prayerCalcVersion || parsed.prayerCalcVersion < 4;
    const baseOffsets = {...DEFAULT_SETTINGS.prayerOffsets, ...(parsed.prayerOffsets ?? {})};
    const resolvedOffsets = needsV4Calibration
      ? {
          ...baseOffsets,
          sunrise: (parsed.prayerOffsets?.sunrise ?? 0) === 0 ? 1 : baseOffsets.sunrise,
          maghrib: (parsed.prayerOffsets?.maghrib ?? 0) === 0 ? -1 : baseOffsets.maghrib,
        }
      : baseOffsets;
    const resolvedHijriOffset =
      needsV4Calibration && (parsed.hijriOffset ?? 0) === 0
        ? -1
        : parsed.hijriOffset ?? DEFAULT_SETTINGS.hijriOffset;
    const savedCity = parsed.city;
    const syncedCity = savedCity
      ? !savedCity.isCustom && !savedCity.isAuto
        ? CITIES.find((c) => c.id === savedCity.id) ?? savedCity
        : savedCity
      : DEFAULT_CITY;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      method: resolvedMethod,
      prayerCalcVersion: 4,
      hijriOffset: resolvedHijriOffset,
      customAngles: {...DEFAULT_SETTINGS.customAngles, ...(parsed.customAngles ?? {})},
      prayerOffsets: resolvedOffsets,
      customPrayerLabels: parsed.customPrayerLabels ?? {},
      prayerAlerts: {...DEFAULT_SETTINGS.prayerAlerts, ...(parsed.prayerAlerts ?? {})},
      adhanVoices: parsed.adhanVoices ?? {},
      city: syncedCity,
      eventReminders: parsed.eventReminders ?? DEFAULT_SETTINGS.eventReminders,
      customTexts: parsed.customTexts ?? {},
      bookmarkedDuas: parsed.bookmarkedDuas ?? [],
      favoriteSayings: parsed.favoriteSayings ?? [],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // storage full or unavailable
  }
}

export function getDefaultTasbih(): TasbihState {
  const today = getTodayKey();
  return {
    mode: 'zahra',
    stageIndex: 0,
    count: 0,
    todayKey: today,
    todayCompletions: 0,
    totalCompletions: 0,
    history: {},
    openPhrase: 'سُبْحَانَ اللهِ',
    openCount: 0,
    openTarget: null,
    openTodayTotal: 0,
    openGrandTotal: 0,
    openHistory: {},
  };
}

export function loadTasbih(): TasbihState {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(TASBIH_KEY);
    if (!raw) return getDefaultTasbih();
    const parsed = JSON.parse(raw) as Partial<TasbihState>;
    const history = parsed.history ?? {};
    const openHistory = parsed.openHistory ?? {};
    const isSameDay = parsed.todayKey === today;
    return {
      mode: parsed.mode === 'open' ? 'open' : 'zahra',
      stageIndex: parsed.stageIndex ?? 0,
      count: parsed.count ?? 0,
      todayKey: today,
      todayCompletions: isSameDay ? (parsed.todayCompletions ?? history[today] ?? 0) : (history[today] ?? 0),
      totalCompletions: parsed.totalCompletions ?? 0,
      history,
      openPhrase: parsed.openPhrase ?? 'سُبْحَانَ اللهِ',
      openCount: parsed.openCount ?? 0,
      openTarget: typeof parsed.openTarget === 'number' ? parsed.openTarget : null,
      openTodayTotal: isSameDay ? (parsed.openTodayTotal ?? openHistory[today] ?? 0) : (openHistory[today] ?? 0),
      openGrandTotal: parsed.openGrandTotal ?? 0,
      openHistory,
    };
  } catch {
    return getDefaultTasbih();
  }
}

export function saveTasbih(state: TasbihState): void {
  try {
    localStorage.setItem(TASBIH_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function loadCustomDuas(): DuaItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DUAS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DuaItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomDuas(items: DuaItem[]): void {
  try {
    localStorage.setItem(CUSTOM_DUAS_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadCustomCities(): CityLocation[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CITIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CityLocation[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomCities(items: CityLocation[]): void {
  try {
    localStorage.setItem(CUSTOM_CITIES_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}
