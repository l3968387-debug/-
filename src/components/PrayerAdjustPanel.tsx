import React from 'react';
import {RotateCcw} from 'lucide-react';
import type {AppSettings, PrayerKey} from '../types';
import {
  PRAYER_LABELS,
  PRAYER_ORDER,
  PRAYER_SHORT_LABELS,
} from '../utils/prayerTimes';
import {formatClockTime, formatDigits} from '../utils/numerals';

interface PrayerAdjustPanelProps {
  settings: AppSettings;
  prayerTimes: Record<PrayerKey, Date>;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

const MIN_OFFSET = -30;
const MAX_OFFSET = 30;

/**
 * Simple, live-preview prayer time and label adjustment panel modeled after
 * Haqibat Al-Mu'min / Haqibat Al-Kawthar. Lets users nudge minutes gently (-/+),
 * optionally customize each prayer's display name, and keeps all changes locked
 * locally in the device without shifting unexpectedly.
 */
export const PrayerAdjustPanel: React.FC<PrayerAdjustPanelProps> = ({
  settings,
  prayerTimes,
  onUpdateSettings,
}) => {
  const customLabels = settings.customPrayerLabels ?? {};

  const hasAnyCustomization = PRAYER_ORDER.some((key) => {
    const offset = settings.prayerOffsets[key] ?? 0;
    const label = customLabels[key]?.trim() ?? '';
    return offset !== 0 || label.length > 0;
  });

  const handleOffsetChange = (key: PrayerKey, nextVal: number) => {
    const clamped = Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, nextVal));
    onUpdateSettings({
      prayerOffsets: {
        ...settings.prayerOffsets,
        [key]: clamped,
      },
    });
  };

  const handleLabelChange = (key: PrayerKey, value: string) => {
    const nextLabels = {...customLabels};
    if (value.trim().length === 0) {
      delete nextLabels[key];
    } else {
      nextLabels[key] = value.slice(0, 28);
    }
    onUpdateSettings({customPrayerLabels: nextLabels});
  };

  const handleResetAll = () => {
    onUpdateSettings({
      prayerOffsets: {
        fajr: 0,
        sunrise: 0,
        dhuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
      },
      customPrayerLabels: {},
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs leading-5 text-[#546A62] dark:text-[#9CB1A8]">
          اضبط كل وقت بالدقيقة أو عدّل اسمه كما في حقيبة المؤمن والكوثر. التعديل يُحفظ ثابتاً في جهازك ولا يتغيّر من تلقاء نفسه.
        </p>
        {hasAnyCustomization && (
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/5 dark:hover:bg-white/5 transition-colors min-h-[36px] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استعادة الافتراضي</span>
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {PRAYER_ORDER.map((key) => {
          const offset = settings.prayerOffsets[key] ?? 0;
          const liveClock = formatClockTime(
            prayerTimes[key],
            settings.city.timezone,
            settings.numerals
          );
          const labelValue = customLabels[key] ?? '';

          return (
            <div
              key={key}
              className="rounded-2xl bg-[#F6F7F4] dark:bg-[#091A14] border border-[#0B3D2E]/8 dark:border-white/8 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`adjust-label-${key}`}
                    className="block text-[11px] font-medium text-[#5B7068] dark:text-[#9CB1A8] mb-1"
                  >
                    الاسم الظاهر ({PRAYER_SHORT_LABELS[key]})
                  </label>
                  <input
                    id={`adjust-label-${key}`}
                    type="text"
                    value={labelValue}
                    onChange={(e) => handleLabelChange(key, e.target.value)}
                    placeholder={PRAYER_LABELS[key]}
                    maxLength={28}
                    className="w-full rounded-xl border border-[#0B3D2E]/12 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#10241D] dark:text-[#EDF2EE] placeholder:text-[#7D9189] dark:placeholder:text-[#758E84] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  />
                </div>

                <div className="text-left shrink-0 pt-4">
                  <div className="text-base sm:text-lg font-bold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F] leading-none">
                    {liveClock.time}{' '}
                    <span className="text-[11px] font-medium text-[#5B7068] dark:text-[#9CB1A8]">
                      {liveClock.period}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#0B3D2E]/8 dark:border-white/8">
                <span className="text-[11px] text-[#5B7068] dark:text-[#9CB1A8]">
                  تعديل الدقائق
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOffsetChange(key, offset - 1)}
                    aria-label={`إنقاص دقيقة من ${PRAYER_SHORT_LABELS[key]}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] text-base font-bold text-[#0B3D2E] dark:text-[#EDF2EE] hover:border-[#C69B3C] active:scale-95 transition-all"
                  >
                    −
                  </button>
                  <span
                    className={`min-w-[54px] text-center text-xs font-bold tabular-nums ${
                      offset !== 0
                        ? 'text-[#9E7928] dark:text-[#DFBE6F]'
                        : 'text-[#3C524A] dark:text-[#C0D1C9]'
                    }`}
                  >
                    {offset === 0
                      ? formatDigits('0 د', settings.numerals)
                      : formatDigits(`${offset > 0 ? '+' : ''}${offset} د`, settings.numerals)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOffsetChange(key, offset + 1)}
                    aria-label={`زيادة دقيقة إلى ${PRAYER_SHORT_LABELS[key]}`}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] text-base font-bold text-[#0B3D2E] dark:text-[#EDF2EE] hover:border-[#C69B3C] active:scale-95 transition-all"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
