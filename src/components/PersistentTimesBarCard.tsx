import React from 'react';
import {ChevronUp} from 'lucide-react';
import type {NumeralStyle, PrayerKey} from '../types';
import {formatClockTime} from '../utils/numerals';

import {getPrayerLabel} from '../utils/prayerTimes';

interface PersistentTimesBarCardProps {
  cityName: string;
  timezone: string;
  numerals: NumeralStyle;
  times: Record<PrayerKey, Date>;
  nextKey: PrayerKey;
  isTomorrow: boolean;
  customLabels?: Partial<Record<PrayerKey, string>>;
  onClick?: () => void;
}

/**
 * Exact 4-column prayer-times widget / notification-bar layout
 * (الصبح · الشروق · الظهر · المغرب) modeled after the classic
 * Haqibat Al-Mu'min Android notification strip.
 */
export const PersistentTimesBarCard: React.FC<PersistentTimesBarCardProps> = ({
  cityName,
  timezone,
  numerals,
  times,
  nextKey,
  isTomorrow,
  customLabels,
  onClick,
}) => {
  const columns: Array<{key: PrayerKey; label: string}> = [
    {key: 'fajr', label: getPrayerLabel('fajr', customLabels, true)},
    {key: 'sunrise', label: getPrayerLabel('sunrise', customLabels, true)},
    {key: 'dhuhr', label: getPrayerLabel('dhuhr', customLabels, true)},
    {key: 'maghrib', label: getPrayerLabel('maghrib', customLabels, true)},
  ];

  const content = (
    <div className="w-full rounded-[26px] bg-[#2B2D2B] dark:bg-[#1E2421] border border-white/10 px-4 sm:px-5 py-3.5 text-white shadow-sm">
      {/* Header Row: Emblem + App Title on right (RTL), chevron on left */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="شعار حقيبة المؤمن"
            className="h-7 w-7 rounded-lg shrink-0"
          />
          <span className="text-xs sm:text-[13px] font-medium text-white/80 truncate">
            حقيبة المؤمن <span aria-hidden="true">·</span> {cityName}
          </span>
        </div>
        <ChevronUp className="h-4 w-4 text-white/75 shrink-0" aria-hidden="true" />
      </div>

      {/* 4-column RTL Prayer Times Row */}
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        {columns.map((col) => {
          const clk = formatClockTime(times[col.key], timezone, numerals);
          const isNext = nextKey === col.key && !isTomorrow;
          return (
            <div key={col.key} className="min-w-0 space-y-1">
              <div
                className={`text-xs sm:text-[13px] font-medium leading-none ${
                  isNext ? 'text-[#DFBE6F]' : 'text-white/90'
                }`}
              >
                {col.label}
              </div>
              <div
                className={`text-[13px] sm:text-base font-bold tabular-nums leading-tight ${
                  isNext ? 'text-[#DFBE6F]' : 'text-white'
                }`}
              >
                {clk.time}{' '}
                <span className="text-[10px] sm:text-xs font-normal text-white/75">
                  {clk.period}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-right block focus:outline-none focus:ring-2 focus:ring-[#C69B3C] rounded-[26px]"
      >
        {content}
      </button>
    );
  }

  return content;
};
