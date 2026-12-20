import React, {useMemo, useState} from 'react';
import {Bell, BellOff} from 'lucide-react';
import {RELIGIOUS_EVENTS} from '../data/events';
import type {AppSettings, EventCategory} from '../types';
import {daysUntilHijriDate, HIJRI_MONTHS, type HijriDateParts} from '../utils/hijri';
import {formatDigits} from '../utils/numerals';

interface EventsViewProps {
  settings: AppSettings;
  hijri: HijriDateParts;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

const CATEGORY_TABS: {id: 'all' | EventCategory; label: string}[] = [
  {id: 'all', label: 'الكل'},
  {id: 'birth', label: 'المواليد'},
  {id: 'martyrdom', label: 'الاستشهاد والوفيات'},
  {id: 'eid', label: 'الأعياد'},
  {id: 'season', label: 'المواسم والشعائر'},
];

const CATEGORY_NAMES: Record<EventCategory, string> = {
  birth: 'ولادة مباركة',
  martyrdom: 'ذكرى استشهاد أو وفاة',
  eid: 'عيد إسلامي',
  season: 'مناسبة وموسم عبادي',
};

export const EventsView: React.FC<EventsViewProps> = ({
  settings,
  hijri,
  onUpdateSettings,
}) => {
  const [filter, setFilter] = useState<'all' | EventCategory>('all');

  const sortedEvents = useMemo(() => {
    return RELIGIOUS_EVENTS.filter((e) => filter === 'all' || e.category === filter)
      .map((event) => ({
        event,
        daysLeft: daysUntilHijriDate(hijri, event.month, event.day),
      }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [filter, hijri]);

  const toggleReminder = async (eventId: string) => {
    const next = {...settings.eventReminders};
    if (next[eventId]) {
      delete next[eventId];
    } else {
      next[eventId] = 1;
      if ('Notification' in window && Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          // ignore
        }
      }
    }
    onUpdateSettings({eventReminders: next});
  };

  const changeLeadDays = (eventId: string, days: number) => {
    onUpdateSettings({
      eventReminders: {
        ...settings.eventReminders,
        [eventId]: days,
      },
    });
  };

  return (
    <div className="space-y-5 animate-page-enter">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          المناسبات الدينية
        </h1>
        <p className="mt-1 text-xs text-[#546A62] dark:text-[#A4B7AF]">
          تاريخ اليوم الهجري: {hijri.formatted} · تُحسب الأيام المتبقية تقريبياً ويمكن ضبط فرق الهلال من الإعدادات.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              filter === tab.id
                ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                : 'bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 text-[#3C524A] dark:text-[#BDD0C8] hover:border-[#C69B3C]/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {sortedEvents.map(({event, daysLeft}) => {
          const reminderDays = settings.eventReminders[event.id];
          const isReminderOn = Boolean(reminderDays);
          const isToday = daysLeft === 0;
          const isSoon = daysLeft <= 7;

          return (
            <div
              key={event.id}
              className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                isToday
                  ? 'bg-[#C69B3C]/14 dark:bg-[#C69B3C]/18 border-[#C69B3C]/50'
                  : 'bg-white dark:bg-[#0D221B] border-[#0B3D2E]/10 dark:border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9E7928] dark:text-[#DFBE6F] font-medium">
                    <span>
                      {formatDigits(event.day, settings.numerals)}{' '}
                      {HIJRI_MONTHS[event.month - 1]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#546A62] dark:text-[#9CB1A8] font-normal">
                      {CATEGORY_NAMES[event.category]}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#10241D] dark:text-[#F0F4F1] leading-snug">
                    {event.title}
                  </h2>
                  <p className="text-xs leading-6 text-[#546A62] dark:text-[#A4B7AF]">
                    {event.description}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className={`text-xs font-bold tabular-nums whitespace-nowrap ${
                      isSoon
                        ? 'text-[#9E7928] dark:text-[#DFBE6F]'
                        : 'text-[#4D635B] dark:text-[#A4B7AF]'
                    }`}
                  >
                    {isToday
                      ? 'اليوم'
                      : `بعد ${formatDigits(daysLeft, settings.numerals)} يوم`}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleReminder(event.id)}
                    aria-label={isReminderOn ? 'إلغاء التنبيه' : 'تفعيل التنبيه'}
                    className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                      isReminderOn
                        ? 'bg-[#0B3D2E]/10 dark:bg-[#C69B3C]/20 text-[#0B3D2E] dark:text-[#DFBE6F]'
                        : 'text-[#8CA098] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {isReminderOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {isReminderOn && (
                <div className="mt-3 pt-3 border-t border-[#0B3D2E]/8 dark:border-white/8 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#546A62] dark:text-[#9CB1A8]">التنبيه قبل المناسبة:</span>
                  {[1, 2, 3].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => changeLeadDays(event.id, d)}
                      className={`rounded-lg px-2.5 py-1 font-semibold min-h-[34px] transition-colors ${
                        reminderDays === d
                          ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                          : 'bg-[#F4F6F2] dark:bg-[#091A14] text-[#4D635B] dark:text-[#A9BCB4]'
                      }`}
                    >
                      {d === 1
                        ? 'قبل يوم'
                        : d === 2
                          ? 'قبل يومين'
                          : `قبل ${formatDigits(3, settings.numerals)} أيام`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
