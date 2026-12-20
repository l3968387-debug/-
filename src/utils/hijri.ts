import type {NumeralStyle} from '../types';
import {formatDigits} from './numerals';

export const HIJRI_MONTHS = [
  'محرم الحرام',
  'صفر الخير',
  'ربيع الأول',
  'ربيع الثاني',
  'جمادى الأولى',
  'جمادى الثانية',
  'رجب الأصب',
  'شعبان المعظم',
  'رمضان المبارك',
  'شوال المكرم',
  'ذو القعدة الحرام',
  'ذو الحجة الحرام',
];

export interface HijriDateParts {
  day: number;
  month: number; // 1..12
  year: number;
  monthName: string;
  formatted: string;
}

/**
 * Fallback arithmetic Islamic (tabular) conversion when Intl islamic calendar is unavailable.
 */
function gregorianToTabularHijri(date: Date): {day: number; month: number; year: number} {
  const jd = Math.floor(date.getTime() / 86400000) + 2440588;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return {day, month, year};
}

export function getHijriDate(
  date: Date,
  offsetDays: number,
  numerals: NumeralStyle
): HijriDateParts {
  const adjusted = new Date(date.getTime() + offsetDays * 86400000);
  let day = 1;
  let month = 1;
  let year = 1448;

  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(adjusted);
    const d = Number(parts.find((p) => p.type === 'day')?.value);
    const m = Number(parts.find((p) => p.type === 'month')?.value);
    const y = Number(parts.find((p) => p.type === 'year')?.value);
    if (d && m && y) {
      day = d;
      month = m;
      year = y;
    } else {
      const fb = gregorianToTabularHijri(adjusted);
      day = fb.day;
      month = fb.month;
      year = fb.year;
    }
  } catch {
    const fb = gregorianToTabularHijri(adjusted);
    day = fb.day;
    month = fb.month;
    year = fb.year;
  }

  const monthName = HIJRI_MONTHS[(month - 1 + 12) % 12];
  const formatted = formatDigits(`${day} ${monthName} ${year} هـ`, numerals);
  return {day, month, year, monthName, formatted};
}

export function getGregorianFormatted(date: Date, numerals: NumeralStyle): string {
  const weekday = new Intl.DateTimeFormat('ar-IQ', {weekday: 'long'}).format(date);
  const day = date.getDate();
  const monthName = new Intl.DateTimeFormat('ar-IQ', {month: 'long'}).format(date);
  const year = date.getFullYear();
  return formatDigits(`${weekday}، ${day} ${monthName} ${year} م`, numerals);
}

/**
 * Estimates days until a target Hijri month/day (0 = today).
 * Uses alternating 30/29 day Islamic months approximation.
 */
export function daysUntilHijriDate(
  current: {day: number; month: number},
  targetMonth: number,
  targetDay: number
): number {
  const dayOfYear = (m: number, d: number) => {
    let total = 0;
    for (let i = 1; i < m; i++) {
      total += i % 2 === 1 ? 30 : 29;
    }
    return total + d;
  };
  const nowIdx = dayOfYear(current.month, current.day);
  const targetIdx = dayOfYear(targetMonth, targetDay);
  const diff = targetIdx - nowIdx;
  return diff >= 0 ? diff : 354 + diff;
}
