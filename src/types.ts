export type AppRoute =
  | 'home'
  | 'prayers'
  | 'duas'
  | 'adhkar'
  | 'tasbih'
  | 'qibla'
  | 'events'
  | 'sayings'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export type NumeralStyle = 'arabic-indic' | 'western';

export type CalculationMethodId = 'iraq' | 'tehran' | 'sistani' | 'custom';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  governorate?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  isAuto?: boolean;
  isCustom?: boolean;
}

export interface CustomAngles {
  fajr: number;
  maghrib: number;
  isha: number;
}

export type AdhanVoiceId = 'chime' | 'osama' | 'basim' | 'custom';

export interface AdhanVoiceMeta {
  fileName: string;
  sizeBytes: number;
  remoteUrl?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  numerals: NumeralStyle;
  method: CalculationMethodId;
  prayerCalcVersion?: number;
  customAngles: CustomAngles;
  prayerOffsets: Record<PrayerKey, number>;
  customPrayerLabels?: Partial<Record<PrayerKey, string>>;
  prayerAlerts: Record<PrayerKey, boolean>;
  playAdhanAudio: boolean;
  showPersistentTimesNotif?: boolean;
  adhanVolume: number;
  selectedAdhanVoice: AdhanVoiceId;
  adhanVoices: Partial<Record<Exclude<AdhanVoiceId, 'chime'>, AdhanVoiceMeta>>;
  hasCustomAdhanAudio: boolean;
  customAdhanFileName: string;
  hijriOffset: number;
  fontSizeScale: number; // 1 = normal, range 0.85 to 1.65
  tasbihVibration: boolean;
  tasbihSound: boolean;
  city: CityLocation;
  eventReminders: Record<string, number>; // eventId -> daysBefore (1 | 2 | 3)
  customTexts: Record<string, string>; // dua/ziyara id -> user verified Arabic text
  bookmarkedDuas: string[];
  favoriteSayings: string[];
}

export interface TasbihStage {
  id: 'takbir' | 'tahmid' | 'tasbih';
  phrase: string;
  transliterationHint: string;
  target: number;
}

export type TasbihMode = 'zahra' | 'open';

export interface TasbihState {
  mode: TasbihMode;
  stageIndex: number; // 0, 1, 2
  count: number;
  todayKey: string;
  todayCompletions: number;
  totalCompletions: number;
  history: Record<string, number>; // YYYY-MM-DD -> completions
  // Open free-form tasbih state
  openPhrase: string;
  openCount: number;
  openTarget: number | null; // null = infinite / unlimited
  openTodayTotal: number;
  openGrandTotal: number;
  openHistory: Record<string, number>; // YYYY-MM-DD -> taps count
}

export type DuaCategory = 'weekly' | 'occasions' | 'sahifa' | 'general';

export interface DuaItem {
  id: string;
  title: string;
  category: DuaCategory;
  timing: string;
  source: string;
  summary: string;
  /** Only populated when the exact verbatim text is 100% verified and short enough for zero-error accuracy. */
  verifiedText?: string;
  isVerifiedVerbatim: boolean;
}

export type AdhkarCategory = 'morning' | 'evening' | 'taqibat' | 'ziyarat';

export interface AdhkarItem {
  id: string;
  title: string;
  category: AdhkarCategory;
  timing: string;
  source: string;
  summary: string;
  repetitions?: number;
  verifiedText?: string;
  isVerifiedVerbatim: boolean;
}

export type EventCategory = 'birth' | 'martyrdom' | 'eid' | 'season';

export interface ReligiousEvent {
  id: string;
  title: string;
  month: number; // 1..12 Hijri
  day: number; // 1..30 Hijri
  category: EventCategory;
  description: string;
}

export interface ImamSaying {
  id: string;
  text: string;
  source: string;
  topic: string;
}
