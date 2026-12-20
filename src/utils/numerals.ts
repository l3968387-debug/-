import type {NumeralStyle} from '../types';

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatDigits(value: string | number, style: NumeralStyle): string {
  const str = String(value);
  if (style === 'western') return str;
  return str.replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

export function padTwo(num: number): string {
  return String(Math.floor(Math.max(0, num))).padStart(2, '0');
}

export function formatCountdown(totalSeconds: number, style: NumeralStyle): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return formatDigits(`${padTwo(h)}:${padTwo(m)}:${padTwo(s)}`, style);
}

export function formatClockTime(
  date: Date,
  timezone: string,
  style: NumeralStyle
): {time: string; period: string} {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).formatToParts(date);

    const hour = parts.find((p) => p.type === 'hour')?.value ?? '12';
    const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
    const dayPeriod = parts.find((p) => p.type === 'dayPeriod')?.value ?? 'AM';
    const arabicPeriod = dayPeriod.toUpperCase() === 'AM' ? 'ص' : 'م';
    return {
      time: formatDigits(`${padTwo(Number(hour))}:${minute}`, style),
      period: arabicPeriod,
    };
  } catch {
    const h24 = date.getHours();
    const h12 = h24 % 12 || 12;
    const m = date.getMinutes();
    return {
      time: formatDigits(`${padTwo(h12)}:${padTwo(m)}`, style),
      period: h24 < 12 ? 'ص' : 'م',
    };
  }
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = padTwo(date.getMonth() + 1);
  const d = padTwo(date.getDate());
  return `${y}-${m}-${d}`;
}
