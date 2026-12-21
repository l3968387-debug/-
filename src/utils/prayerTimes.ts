import type {CalculationMethodId, CustomAngles, PrayerKey} from '../types';

export interface CalculationMethodSpec {
  id: CalculationMethodId;
  name: string;
  shortName: string;
  description: string;
  fajrAngle: number;
  maghribAngle: number;
  ishaAngle: number;
}

export const CALCULATION_METHODS: Record<CalculationMethodId, CalculationMethodSpec> = {
  iraq: {
    id: 'iraq',
    name: 'العراق والنجف الأشرف (مكتب السيد السيستاني — ١٨° / ٤°)',
    shortName: 'العراق / السيستاني (١٨°)',
    description: 'الفجر ١٨° · المغرب ٤° (ذهاب الحمرة المشرقية) · العشاء ١٤° — مطابقة لتوقيت العتبة العلوية والوقف الشيعي',
    fajrAngle: 18.0,
    maghribAngle: 4.0,
    ishaAngle: 14.0,
  },
  tehran: {
    id: 'tehran',
    name: 'معهد الجيوفيزياء — جامعة طهران (١٧.٧° / ٤.٥°)',
    shortName: 'جامعة طهران',
    description: 'الفجر ١٧.٧° · المغرب ٤.٥° · العشاء ١٤° (معتمد في إيران عند الشيعة الإمامية)',
    fajrAngle: 17.7,
    maghribAngle: 4.5,
    ishaAngle: 14.0,
  },
  sistani: {
    id: 'sistani',
    name: 'معهد لواء قم (١٦° / ٤°)',
    shortName: 'لواء قم (١٦°)',
    description: 'الفجر ١٦° · المغرب ٤° · العشاء ١٤° (يؤخر الفجر قرابة ٩ دقائق مقارنةً بتوقيت العراق)',
    fajrAngle: 16.0,
    maghribAngle: 4.0,
    ishaAngle: 14.0,
  },
  custom: {
    id: 'custom',
    name: 'زوايا مخصصة',
    shortName: 'مخصصة',
    description: 'تحديد زوايا الفجر والمغرب والعشاء يدوياً وفق مرجعيتك أو تقويم مدينتك',
    fajrAngle: 18.0,
    maghribAngle: 4.0,
    ishaAngle: 14.0,
  },
};

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  fajr: 'صلاة الصبح (الفجر)',
  sunrise: 'الشروق',
  dhuhr: 'الظهرين (الظهر والعصر)',
  asr: 'العصر (وقت الفضيلة)',
  maghrib: 'المغرب والعشاء',
  isha: 'العشاء (انقضاء الشفق)',
};

export const PRAYER_SHORT_LABELS: Record<PrayerKey, string> = {
  fajr: 'الصبح',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export function getPrayerLabel(
  key: PrayerKey,
  customLabels?: Partial<Record<PrayerKey, string>>,
  short = false
): string {
  const custom = customLabels?.[key]?.trim();
  if (custom) return custom;
  return short ? PRAYER_SHORT_LABELS[key] : PRAYER_LABELS[key];
}

/**
 * Primary Ja'fari prayer entries where each prayer time actually begins.
 * In Ja'fari jurisprudence:
 * - Dhuhr & Asr share their time starting at solar noon (زوال الشمس).
 * - Maghrib & Isha share their time starting after sunset redness fades (ذهاب الحمرة المشرقية).
 */
export const PRAYER_ORDER: PrayerKey[] = [
  'fajr',
  'sunrise',
  'dhuhr',
  'maghrib',
];

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function fixAngle(a: number): number {
  let r = a - 360 * Math.floor(a / 360);
  if (r < 0) r += 360;
  return r;
}

function fixHour(h: number): number {
  let r = h - 24 * Math.floor(h / 24);
  if (r < 0) r += 24;
  return r;
}

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): {declination: number; eqTime: number} {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG));
  const e = 23.439 - 0.00000036 * D;
  const RA = (Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) * RAD) / 15;
  const decl = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) * RAD;
  let eqt = q / 15 - fixHour(RA);
  while (eqt > 12) eqt -= 24;
  while (eqt < -12) eqt += 24;
  return {declination: decl, eqTime: eqt};
}

/**
 * Returns timezone offset in hours (e.g. +3 for Baghdad, -5 for Detroit)
 * for a specific UTC instant and IANA timezone name.
 */
function getTimezoneOffsetHours(date: Date, timezone: string): number {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const localAsUtc = Date.UTC(
      get('year'),
      get('month') - 1,
      get('day'),
      get('hour') === 24 ? 0 : get('hour'),
      get('minute'),
      get('second')
    );
    return (localAsUtc - date.getTime()) / 3600000;
  } catch {
    return -date.getTimezoneOffset() / 60;
  }
}

function getLocalDateParts(date: Date, timezone: string): {year: number; month: number; day: number} {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    return {
      year: Number(parts.find((p) => p.type === 'year')?.value),
      month: Number(parts.find((p) => p.type === 'month')?.value),
      day: Number(parts.find((p) => p.type === 'day')?.value),
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }
}

function hourAngleForAltitude(lat: number, decl: number, angleDeg: number): number {
  const num =
    -Math.sin(angleDeg * DEG) - Math.sin(lat * DEG) * Math.sin(decl * DEG);
  const den = Math.cos(lat * DEG) * Math.cos(decl * DEG);
  const cosH = Math.max(-1, Math.min(1, num / den));
  return (Math.acos(cosH) * RAD) / 15;
}

function computeAsrHourAngle(lat: number, decl: number, shadowFactor: number): number {
  const angle = -Math.atan(1 / (shadowFactor + Math.tan(Math.abs(lat - decl) * DEG))) * RAD;
  return hourAngleForAltitude(lat, decl, angle);
}

export interface ComputedPrayerTimes {
  times: Record<PrayerKey, Date>;
  sunset: Date;
  jafariMidnight: Date;
}

/**
 * Computes Ja'fari prayer times as exact minute-aligned Date objects (:00 seconds)
 * for the local date of `referenceDate` in the specified `timezone`.
 * Uses 2-pass iterative solar refinement so times enter right when the clock hits the minute.
 */
export function calculatePrayerTimes(
  referenceDate: Date,
  latitude: number,
  longitude: number,
  timezone: string,
  methodId: CalculationMethodId,
  customAngles: CustomAngles,
  offsets: Record<PrayerKey, number>
): ComputedPrayerTimes {
  const spec = CALCULATION_METHODS[methodId] ?? CALCULATION_METHODS.iraq;
  const fajrAngle = methodId === 'custom' ? customAngles.fajr : spec.fajrAngle;
  const maghribAngle = methodId === 'custom' ? customAngles.maghrib : spec.maghribAngle;
  const ishaAngle = methodId === 'custom' ? customAngles.isha : spec.ishaAngle;

  const {year, month, day} = getLocalDateParts(referenceDate, timezone);
  const tzOffsetHours = getTimezoneOffsetHours(referenceDate, timezone);
  const jdBase = julianDay(year, month, day) - longitude / (15 * 24);

  const computeIterative = (
    initialHour: number,
    fn: (decl: number, midday: number) => number,
    baseJd = jdBase
  ) => {
    let h = initialHour;
    for (let i = 0; i < 2; i++) {
      const {declination, eqTime} = sunPosition(baseJd + h / 24);
      const midday = fixHour(12 - eqTime);
      h = fn(declination, midday);
    }
    return h;
  };

  const fajrH = computeIterative(5, (d, m) => m - hourAngleForAltitude(latitude, d, fajrAngle));
  const sunriseH = computeIterative(6, (d, m) => m - hourAngleForAltitude(latitude, d, 0.833));
  const dhuhrH = computeIterative(12, (_, m) => m);
  const asrH = computeIterative(15, (d, m) => m + computeAsrHourAngle(latitude, d, 1));
  const sunsetH = computeIterative(18, (d, m) => m + hourAngleForAltitude(latitude, d, 0.833));
  const maghribH = computeIterative(18, (d, m) => m + hourAngleForAltitude(latitude, d, maghribAngle));
  const ishaH = computeIterative(19, (d, m) => m + hourAngleForAltitude(latitude, d, ishaAngle));
  const nextFajrH = computeIterative(
    5,
    (d, m) => m - hourAngleForAltitude(latitude, d, fajrAngle),
    jdBase + 1
  );

  // Align to the start of the entered minute (:00 seconds) matching Haqibat Al-Mu'min
  // and Iraqi prayer tables (Al-Zubayr: Fajr 05:15, Sunrise 06:41, Dhuhr 11:46, Maghrib 17:08).
  const toMinuteDate = (localSolarHour: number, offsetMinutes = 0, dayShift = 0): Date => {
    const localClockHour = localSolarHour + tzOffsetHours - longitude / 15;
    const midnightUtc = Date.UTC(year, month - 1, day + dayShift, 0, 0, 0);
    const rawMs = midnightUtc + (localClockHour - tzOffsetHours) * 3600000;
    const alignedMs = Math.floor(rawMs / 60000) * 60000 + offsetMinutes * 60000;
    return new Date(alignedMs);
  };

  const times: Record<PrayerKey, Date> = {
    fajr: toMinuteDate(fajrH, offsets.fajr),
    sunrise: toMinuteDate(sunriseH, offsets.sunrise),
    dhuhr: toMinuteDate(dhuhrH, offsets.dhuhr),
    asr: toMinuteDate(asrH, offsets.asr),
    maghrib: toMinuteDate(maghribH, offsets.maghrib),
    isha: toMinuteDate(ishaH, offsets.isha),
  };

  const sunset = toMinuteDate(sunsetH, 0);
  const nextFajr = toMinuteDate(nextFajrH, offsets.fajr, 1);
  // Ja'fari midnight: exact midpoint between sunset and next day's Fajr
  const jafariMidnightMs = Math.floor((sunset.getTime() + nextFajr.getTime()) / 2 / 60000) * 60000;
  const jafariMidnight = new Date(jafariMidnightMs);

  return {times, sunset, jafariMidnight};
}

export interface NextPrayerInfo {
  key: PrayerKey;
  label: string;
  time: Date;
  remainingSeconds: number;
  isTomorrow: boolean;
}

export function getNextPrayer(
  now: Date,
  todayTimes: Record<PrayerKey, Date>,
  tomorrowFajr: Date
): NextPrayerInfo {
  for (const key of PRAYER_ORDER) {
    const diffMs = todayTimes[key].getTime() - now.getTime();
    if (diffMs > 0) {
      return {
        key,
        label: PRAYER_LABELS[key],
        time: todayTimes[key],
        remainingSeconds: Math.ceil(diffMs / 1000),
        isTomorrow: false,
      };
    }
  }
  return {
    key: 'fajr',
    label: PRAYER_LABELS.fajr,
    time: tomorrowFajr,
    remainingSeconds: Math.max(0, Math.ceil((tomorrowFajr.getTime() - now.getTime()) / 1000)),
    isTomorrow: true,
  };
}

export interface ActivePrayerPeriod {
  id: 'fajr' | 'duha' | 'dhuhrain' | 'sunset_wait' | 'maghribain' | 'night';
  label: string;
  hint: string;
}

export function getCurrentPrayerPeriod(
  now: Date,
  times: Record<PrayerKey, Date>,
  sunset: Date,
  jafariMidnight: Date
): ActivePrayerPeriod {
  const t = now.getTime();
  if (t < times.fajr.getTime()) {
    return {
      id: 'night',
      label: 'وقت صلاة الليل',
      hint: 'قبل دخول صلاة الصبح (الفجر الصادق)',
    };
  }
  if (t < times.sunrise.getTime()) {
    return {
      id: 'fajr',
      label: 'وقت صلاة الصبح (الفجر)',
      hint: 'يمتد حتى شروق الشمس',
    };
  }
  if (t < times.dhuhr.getTime()) {
    return {
      id: 'duha',
      label: 'قبل دخول وقت الظهرين',
      hint: 'بانتظار زوال الشمس',
    };
  }
  if (t < sunset.getTime()) {
    return {
      id: 'dhuhrain',
      label: 'وقت الظهرين (الظهر والعصر)',
      hint: 'يمتد حتى الغروب الشرعي',
    };
  }
  if (t < times.maghrib.getTime()) {
    return {
      id: 'sunset_wait',
      label: 'الغروب — وقت الاحتياط',
      hint: 'بانتظار ذهاب الحمرة المشرقية لدخول المغرب والعشاء',
    };
  }
  if (t < jafariMidnight.getTime()) {
    return {
      id: 'maghribain',
      label: 'وقت المغرب والعشاء',
      hint: 'الوقت الاختياري يمتد حتى منتصف الليل الشرعي',
    };
  }
  return {
    id: 'night',
    label: 'بعد منتصف الليل الشرعي',
    hint: 'وقت صلاة الليل والاستعداد للفجر',
  };
}

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export function calculateQibla(latitude: number, longitude: number): {
  bearing: number;
  distanceKm: number;
  cardinal: string;
} {
  const phi1 = latitude * DEG;
  const phi2 = KAABA_LAT * DEG;
  const dLambda = (KAABA_LNG - longitude) * DEG;

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const bearing = fixAngle(Math.atan2(y, x) * RAD);

  // Haversine distance
  const dPhi = (KAABA_LAT - latitude) * DEG;
  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(6371 * c);

  const directions = [
    'شمال',
    'شمال شمال شرق',
    'شمال شرق',
    'شرق شمال شرق',
    'شرق',
    'شرق جنوب شرق',
    'جنوب شرق',
    'جنوب جنوب شرق',
    'جنوب',
    'جنوب جنوب غرب',
    'جنوب غرب',
    'غرب جنوب غرب',
    'غرب',
    'غرب شمال غرب',
    'شمال غرب',
    'شمال شمال غرب',
  ];
  const idx = Math.round(bearing / 22.5) % 16;

  return {bearing, distanceKm, cardinal: directions[idx]};
}
