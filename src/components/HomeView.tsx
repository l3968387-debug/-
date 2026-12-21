import React from 'react';
import {
  Bell,
  BookMarked,
  BookOpen,
  Calendar,
  ChevronLeft,
  Clock,
  Compass,
  Copy,
  Check,
  MapPin,
  Quote,
  Settings,
  CircleDot,
} from 'lucide-react';
import type {AppRoute, AppSettings, ImamSaying, PrayerKey, ReligiousEvent} from '../types';
import {
  CALCULATION_METHODS,
  type ActivePrayerPeriod,
  type NextPrayerInfo,
} from '../utils/prayerTimes';
import {formatClockTime, formatCountdown, formatDigits} from '../utils/numerals';
import type {HijriDateParts} from '../utils/hijri';
import {PWAInstallButton} from './PWAInstallButton';
import {PersistentTimesBarCard} from './PersistentTimesBarCard';
import {
  getNotificationPermission,
  isInsideEmbeddedFrame,
} from '../utils/notifications';

interface HomeViewProps {
  settings: AppSettings;
  gregorianFormatted: string;
  hijri: HijriDateParts;
  prayerTimes: Record<PrayerKey, Date>;
  nextPrayer: NextPrayerInfo;
  activePeriod: ActivePrayerPeriod;
  dailySaying: ImamSaying;
  upcomingReminder: {event: ReligiousEvent; daysLeft: number} | null;
  todayTasbihCount: number;
  onNavigate: (route: AppRoute) => void;
  onTogglePersistentBar: (enable: boolean) => Promise<boolean>;
}

const HERO_IMAGE = '/src/assets/images/hero_mosque_emerald_1797766264712.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  gregorianFormatted,
  hijri,
  prayerTimes,
  nextPrayer,
  activePeriod,
  dailySaying,
  upcomingReminder,
  todayTasbihCount,
  onNavigate,
  onTogglePersistentBar,
}) => {
  const [copiedSaying, setCopiedSaying] = React.useState(false);
  const [barFeedback, setBarFeedback] = React.useState<string | null>(null);

  const nextClock = formatClockTime(nextPrayer.time, settings.city.timezone, settings.numerals);
  const methodSpec = CALCULATION_METHODS[settings.method];

  const handleCopySaying = async () => {
    try {
      await navigator.clipboard.writeText(
        `«${dailySaying.text}»\n— الإمام علي بن أبي طالب (عليه السلام) · ${dailySaying.source}`
      );
      setCopiedSaying(true);
      window.setTimeout(() => setCopiedSaying(false), 1800);
    } catch {
      // ignore
    }
  };

  const quickActions: {
    route: AppRoute;
    title: string;
    subtitle: string;
    icon: React.FC<{className?: string}>;
  }[] = [
    {
      route: 'prayers',
      title: 'أوقات الصلاة والأذان',
      subtitle: 'المواقيت الجعفرية ونص الأذان الكامل',
      icon: Clock,
    },
    {
      route: 'duas',
      title: 'الأدعية',
      subtitle: 'الأسبوع · المناسبات · الصحيفة السجادية',
      icon: BookOpen,
    },
    {
      route: 'adhkar',
      title: 'الأذكار والتعقيبات',
      subtitle: 'الصباح والمساء والزيارات المباركة',
      icon: BookMarked,
    },
    {
      route: 'tasbih',
      title: 'تسبيح الزهراء (ع)',
      subtitle: `إنجاز اليوم: ${formatDigits(todayTasbihCount, settings.numerals)} مرة`,
      icon: CircleDot,
    },
    {
      route: 'qibla',
      title: 'اتجاه القبلة',
      subtitle: 'بوصلة دقيقة حسب موقعك الجغرافي',
      icon: Compass,
    },
    {
      route: 'events',
      title: 'المناسبات الدينية',
      subtitle: 'مواليد ووفيات الأئمة والتنبيهات',
      icon: Calendar,
    },
    {
      route: 'sayings',
      title: 'أقوال الإمام علي (ع)',
      subtitle: 'مختارات يومية من نهج البلاغة',
      icon: Quote,
    },
    {
      route: 'settings',
      title: 'الإعدادات',
      subtitle: 'طريقة الحساب والأرقام والمظهر والنسخ',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Hero Prayer & Dates Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B3D2E] text-white shadow-sm">
        <img
          src={HERO_IMAGE}
          alt="زخرفة معمارية إسلامية خضراء داكنة مع لمسات ذهبية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#06241B]/95 via-[#0B3D2E]/82 to-[#071F17]/90"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#DFBE6F]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {settings.city.name}
                  {settings.city.governorate && settings.city.governorate !== settings.city.name
                    ? ` · ${settings.city.governorate}`
                    : ''}
                </span>
              </span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-white/85">{methodSpec.shortName}</span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                {hijri.formatted}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-white/80">
                {gregorianFormatted}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('prayers')}
            className="text-right group rounded-2xl bg-black/28 hover:bg-black/38 border border-[#DFBE6F]/30 px-5 py-4 backdrop-blur-sm transition-colors lg:min-w-[300px]"
          >
            <div className="flex items-center justify-between gap-4 text-xs text-[#DFBE6F]">
              <span>
                القادم{nextPrayer.isTomorrow ? ' (غداً)' : ''}:{' '}
                <strong className="text-white text-sm">{nextPrayer.label}</strong>
              </span>
              <span className="tabular-nums text-white/90 font-medium">
                {nextClock.time} {nextClock.period}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-4">
              <span className="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-white">
                {formatCountdown(nextPrayer.remainingSeconds, settings.numerals)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#DFBE6F] group-hover:-translate-x-0.5 transition-transform">
                <span>المواقيت</span>
                <ChevronLeft className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-white/12 text-[11px] text-white/80">
              الآن: {activePeriod.label}
            </div>
          </button>
        </div>
      </section>

      {/* 4-column persistent-style prayer times strip (الصبح · الشروق · الظهر · المغرب) */}
      <div className="space-y-2">
        <PersistentTimesBarCard
          cityName={settings.city.name}
          timezone={settings.city.timezone}
          numerals={settings.numerals}
          times={prayerTimes}
          nextKey={nextPrayer.key}
          isTomorrow={nextPrayer.isTomorrow}
          customLabels={settings.customPrayerLabels}
          onClick={() => onNavigate('prayers')}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={async () => {
              const nextState = !settings.showPersistentTimesNotif;
              const pinned = await onTogglePersistentBar(nextState);
              if (!nextState) {
                setBarFeedback('تم إزالة الشريط من إشعارات الهاتف.');
              } else if (pinned) {
                setBarFeedback('تم تثبيت الشريط! اسحب شريط الإشعارات من أعلى الهاتف لتراه.');
              } else if (isInsideEmbeddedFrame()) {
                setBarFeedback(
                  'لإظهاره في شريط الهاتف الحقيقي، افتح التطبيق مباشرةً في متصفح Chrome على هاتفك ثم اضغط هذا الزر.'
                );
              } else if (getNotificationPermission() === 'denied') {
                setBarFeedback(
                  'الإشعارات محظورة: اضغط أيقونة القفل بجانب الرابط ← الأذونات ← الإشعارات ← سماح.'
                );
              } else {
                setBarFeedback('اضغط «سماح» عند ظهور طلب الإشعارات ليظهر الشريط أعلى هاتفك.');
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:underline min-h-[36px]"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>
              {settings.showPersistentTimesNotif
                ? 'مُثبّت في شريط الهاتف · إيقاف'
                : 'تثبيت هذا الشريط في إشعارات الهاتف'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('prayers')}
            className="text-xs text-[#546A62] dark:text-[#A4B7AF] hover:underline"
          >
            كل المواقيت والشعارات
          </button>
        </div>
        {barFeedback && (
          <p className="text-xs leading-5 text-[#0B3D2E] dark:text-[#DFBE6F] bg-[#0B3D2E]/6 dark:bg-[#C69B3C]/12 rounded-xl px-3.5 py-2">
            {barFeedback}
          </p>
        )}
      </div>

      {/* Upcoming event reminder notice (if applicable) */}
      {upcomingReminder && (
        <button
          type="button"
          onClick={() => onNavigate('events')}
          className="w-full text-right flex items-center justify-between gap-4 rounded-2xl bg-[#C69B3C]/12 dark:bg-[#C69B3C]/16 border border-[#C69B3C]/35 px-5 py-3.5 hover:bg-[#C69B3C]/18 transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Bell className="h-5 w-5 text-[#9E7928] dark:text-[#DFBE6F] shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#10241D] dark:text-[#F0F4F1] truncate">
                {upcomingReminder.event.title}
              </div>
              <div className="text-xs text-[#59471A] dark:text-[#E5CA87]">
                {upcomingReminder.daysLeft === 0
                  ? 'اليوم'
                  : `بعد ${formatDigits(upcomingReminder.daysLeft, settings.numerals)} ${upcomingReminder.daysLeft === 1 ? 'يوم' : upcomingReminder.daysLeft === 2 ? 'يومين' : 'أيام'}`}
              </div>
            </div>
          </div>
          <ChevronLeft className="h-4 w-4 text-[#9E7928] dark:text-[#DFBE6F] shrink-0" />
        </button>
      )}

      {/* Daily saying of Imam Ali (AS) */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-medium text-[#9E7928] dark:text-[#DFBE6F]">
            حكمة اليوم عن الإمام علي (عليه السلام) · {dailySaying.topic}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void handleCopySaying()}
              aria-label="نسخ القول"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4D635B] dark:text-[#A9BCB4] hover:bg-[#0B3D2E]/5 dark:hover:bg-white/5 transition-colors"
            >
              {copiedSaying ? <Check className="h-4 w-4 text-[#0B3D2E] dark:text-[#DFBE6F]" /> : <Copy className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sayings')}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/5 dark:hover:bg-white/5 min-h-[40px] whitespace-nowrap shrink-0"
            >
              <span>المزيد</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <blockquote className="mt-4 font-display text-2xl sm:text-[26px] leading-[1.85] text-[#10241D] dark:text-[#F0F4F1]">
          «{dailySaying.text}»
        </blockquote>
        <div className="mt-4 text-xs text-[#5B7068] dark:text-[#9CB1A8]">
          المصدر: {dailySaying.source}
        </div>
      </section>

      {/* Main Navigation Grid (Large touch-friendly section buttons) */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#3C524A] dark:text-[#B4C6BE] px-1">
          أقسام حقيبة المؤمن
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="group text-right flex items-center sm:flex-col sm:items-start gap-4 sm:gap-3 rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-4 sm:p-5 hover:border-[#C69B3C]/60 dark:hover:border-[#C69B3C]/50 active:scale-[0.99] transition-all min-h-[72px]"
              >
                <div className="h-11 w-11 rounded-xl bg-[#0B3D2E]/8 dark:bg-[#C69B3C]/14 text-[#0B3D2E] dark:text-[#DFBE6F] flex items-center justify-center shrink-0 group-hover:bg-[#0B3D2E] group-hover:text-white dark:group-hover:bg-[#C69B3C] dark:group-hover:text-[#071A14] transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-base font-bold text-[#10241D] dark:text-[#F0F4F1]">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-[#546A62] dark:text-[#9CB1A8] leading-5">
                    {item.subtitle}
                  </div>
                </div>
                <ChevronLeft className="h-4 w-4 text-[#8CA098] sm:hidden shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Subtle PWA Install Prompt */}
      <div className="sm:max-w-sm">
        <PWAInstallButton />
      </div>
    </div>
  );
};
