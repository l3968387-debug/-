import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BookOpen,
  CircleDot,
  Clock,
  Compass,
  Home,
  Moon,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type {
  AppRoute,
  AppSettings,
  CityLocation,
  DuaItem,
  PrayerKey,
  TasbihState,
} from './types';
import {DEFAULT_CITY} from './data/cities';
import {
  DEFAULT_SETTINGS,
  loadCustomCities,
  loadCustomDuas,
  loadSettings,
  loadTasbih,
  saveCustomCities,
  saveCustomDuas,
  saveSettings,
  saveTasbih,
} from './utils/storage';
import {
  calculatePrayerTimes,
  getCurrentPrayerPeriod,
  getNextPrayer,
  getPrayerLabel,
  PRAYER_ORDER,
} from './utils/prayerTimes';
import {daysUntilHijriDate, getGregorianFormatted, getHijriDate} from './utils/hijri';
import {RELIGIOUS_EVENTS} from './data/events';
import {getDailySaying} from './data/sayings';
import {formatClockTime, getTodayKey} from './utils/numerals';
import {
  ADHAN_VOICE_OPTIONS,
  playAdhanOrChime,
  stopAdhanAudio,
  unlockAudio,
} from './utils/audio';
import {
  closePersistentTimesNotification,
  requestNotificationPermission,
  showAdhanNotification,
  showPersistentTimesNotification,
} from './utils/notifications';
import {syncSettingsToAndroid} from './utils/androidBridge';
import {AdhanAlertModal} from './components/AdhanAlertModal';
import {HomeView} from './components/HomeView';
import {PrayersView} from './components/PrayersView';
import {DuasView} from './components/DuasView';
import {AdhkarView} from './components/AdhkarView';
import {TasbihView} from './components/TasbihView';
import {QiblaView} from './components/QiblaView';
import {EventsView} from './components/EventsView';
import {SayingsView} from './components/SayingsView';
import {SettingsView} from './components/SettingsView';
import {OfflineIndicator} from './components/PWAInstallButton';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [tasbih, setTasbih] = useState<TasbihState>(() => loadTasbih());
  const [customDuas, setCustomDuas] = useState<DuaItem[]>(() => loadCustomDuas());
  const [customCities, setCustomCities] = useState<CityLocation[]>(() => loadCustomCities());
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeAdhanBanner, setActiveAdhanBanner] = useState<{
    prayer: PrayerKey;
    label: string;
    timeText: string;
    isTest?: boolean;
    modalOpen: boolean;
  } | null>(null);

  const triggeredAlertsRef = useRef<Set<string>>(new Set());

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      root.classList.toggle('dark', dark);
    };
    if (settings.theme === 'dark') {
      apply(true);
      return;
    }
    if (settings.theme === 'light') {
      apply(false);
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [settings.theme]);

  // Persist changes to localStorage & native Android APK bridge (if present)
  useEffect(() => {
    saveSettings(settings);
    syncSettingsToAndroid(settings);
  }, [settings]);

  useEffect(() => {
    saveTasbih(tasbih);
  }, [tasbih]);

  useEffect(() => {
    saveCustomDuas(customDuas);
  }, [customDuas]);

  useEffect(() => {
    saveCustomCities(customCities);
  }, [customCities]);

  // Unlock Web Audio on first user interaction so Adhan plays immediately on mobile
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', handleFirstGesture, {once: true, passive: true});
    window.addEventListener('keydown', handleFirstGesture, {once: true});
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Listen to Service Worker notification button actions (Stop Adhan / Open App)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data as {type?: string} | undefined;
      if (data?.type === 'STOP_ADHAN') {
        stopAdhanAudio();
        setActiveAdhanBanner(null);
      } else if (data?.type === 'OPEN_PRAYERS') {
        setRoute('prayers');
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, []);

  // Live 1-second clock tick for countdown & instant wake sync
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    const handleWake = () => setNow(new Date());
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  };

  // Prayer calculations (memoized per city-local day/location/method)
  const daySignature = (() => {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: settings.city.timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(now);
    } catch {
      return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    }
  })();
  const computed = useMemo(
    () =>
      calculatePrayerTimes(
        now,
        settings.city.latitude,
        settings.city.longitude,
        settings.city.timezone,
        settings.method,
        settings.customAngles,
        settings.prayerOffsets
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      daySignature,
      settings.city.latitude,
      settings.city.longitude,
      settings.city.timezone,
      settings.method,
      settings.customAngles,
      settings.prayerOffsets,
    ]
  );

  const tomorrowComputed = useMemo(() => {
    const tomorrow = new Date(now.getTime() + 86400000);
    return calculatePrayerTimes(
      tomorrow,
      settings.city.latitude,
      settings.city.longitude,
      settings.city.timezone,
      settings.method,
      settings.customAngles,
      settings.prayerOffsets
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    daySignature,
    settings.city.latitude,
    settings.city.longitude,
    settings.city.timezone,
    settings.method,
    settings.customAngles,
    settings.prayerOffsets,
  ]);

  const nextPrayer = useMemo(() => {
    const info = getNextPrayer(now, computed.times, tomorrowComputed.times.fajr);
    return {
      ...info,
      label: getPrayerLabel(info.key, settings.customPrayerLabels),
    };
  }, [now, computed.times, tomorrowComputed.times.fajr, settings.customPrayerLabels]);

  const activePeriod = useMemo(
    () => getCurrentPrayerPeriod(now, computed.times, computed.sunset, computed.jafariMidnight),
    [now, computed.times, computed.sunset, computed.jafariMidnight]
  );

  const checkAndTriggerAdhan = useCallback(
    (checkTime: Date) => {
      const todayKey = getTodayKey(checkTime);
      for (const key of PRAYER_ORDER) {
        if (!settings.prayerAlerts[key]) continue;
        const diffMs = checkTime.getTime() - computed.times[key].getTime();
        const alertKey = `${todayKey}-${key}`;
        if (diffMs >= 0 && diffMs < 90000 && !triggeredAlertsRef.current.has(alertKey)) {
          triggeredAlertsRef.current.add(alertKey);
          const label = getPrayerLabel(key, settings.customPrayerLabels);
          const clk = formatClockTime(
            computed.times[key],
            settings.city.timezone,
            settings.numerals
          );
          const timeText = `${clk.time} ${clk.period}`;
          setActiveAdhanBanner({prayer: key, label, timeText, modalOpen: true});
          if (settings.playAdhanAudio) {
            const remoteUrl =
              settings.selectedAdhanVoice !== 'chime'
                ? settings.adhanVoices[settings.selectedAdhanVoice]?.remoteUrl
                : undefined;
            void playAdhanOrChime(
              settings.adhanVolume,
              settings.selectedAdhanVoice,
              undefined,
              remoteUrl
            ).catch(() => {});
          }
          void showAdhanNotification({
            title: `حان الآن وقت ${label}`,
            body: `${settings.city.name} · ${timeText} — الله أكبر`,
            tag: `adhan-${todayKey}-${key}`,
            prayerKey: key,
          });
        }
      }
    },
    [
      computed.times,
      settings.prayerAlerts,
      settings.playAdhanAudio,
      settings.adhanVolume,
      settings.selectedAdhanVoice,
      settings.adhanVoices,
      settings.city.name,
      settings.city.timezone,
      settings.numerals,
      settings.customPrayerLabels,
    ]
  );

  const handleTestAdhan = useCallback(
    async (targetKey?: PrayerKey) => {
      unlockAudio();
      const perm = await requestNotificationPermission();
      const chosenKey = targetKey ?? nextPrayer.key;
      const targetDate = targetKey ? computed.times[targetKey] : new Date();
      const clk = formatClockTime(targetDate, settings.city.timezone, settings.numerals);
      const timeText = `${clk.time} ${clk.period}`;
      const label = getPrayerLabel(chosenKey, settings.customPrayerLabels);

      setActiveAdhanBanner({
        prayer: chosenKey,
        label,
        timeText,
        isTest: true,
        modalOpen: true,
      });

      const remoteUrl =
        settings.selectedAdhanVoice !== 'chime'
          ? settings.adhanVoices[settings.selectedAdhanVoice]?.remoteUrl
          : undefined;
      void playAdhanOrChime(
        settings.adhanVolume,
        settings.selectedAdhanVoice,
        undefined,
        remoteUrl
      ).catch(() => {});

      if (perm === 'granted') {
        return await showAdhanNotification({
          title: `حان الآن وقت ${label}`,
          body: `${settings.city.name} · ${timeText} — الله أكبر`,
          tag: `adhan-test-${chosenKey}-${Date.now()}`,
          prayerKey: chosenKey,
        });
      }
      return false;
    },
    [
      computed.times,
      nextPrayer.key,
      settings.adhanVolume,
      settings.adhanVoices,
      settings.city.name,
      settings.city.timezone,
      settings.numerals,
      settings.selectedAdhanVoice,
      settings.customPrayerLabels,
    ]
  );

  // Trigger Adhan immediately on the 1-second tick & on screen wake
  useEffect(() => {
    checkAndTriggerAdhan(now);
  }, [now, checkAndTriggerAdhan]);

  // Keep the silent persistent 4-column prayer-times bar synced on the phone notification shade
  useEffect(() => {
    if (!settings.showPersistentTimesNotif) return;
    const fmt = (d: Date) => {
      const c = formatClockTime(d, settings.city.timezone, settings.numerals);
      return `${c.time} ${c.period}`;
    };
    void showPersistentTimesNotification({
      cityName: settings.city.name,
      fajr: fmt(computed.times.fajr),
      sunrise: fmt(computed.times.sunrise),
      dhuhr: fmt(computed.times.dhuhr),
      maghrib: fmt(computed.times.maghrib),
      labels: {
        fajr: getPrayerLabel('fajr', settings.customPrayerLabels, true),
        sunrise: getPrayerLabel('sunrise', settings.customPrayerLabels, true),
        dhuhr: getPrayerLabel('dhuhr', settings.customPrayerLabels, true),
        maghrib: getPrayerLabel('maghrib', settings.customPrayerLabels, true),
      },
    });
  }, [
    settings.showPersistentTimesNotif,
    settings.city.name,
    settings.city.timezone,
    settings.numerals,
    settings.customPrayerLabels,
    computed.times,
  ]);

  const handleTogglePersistentBar = useCallback(
    async (enable: boolean): Promise<boolean> => {
      if (!enable) {
        updateSettings({showPersistentTimesNotif: false});
        await closePersistentTimesNotification();
        return false;
      }
      const perm = await requestNotificationPermission();
      if (perm !== 'granted') {
        updateSettings({showPersistentTimesNotif: false});
        return false;
      }
      updateSettings({showPersistentTimesNotif: true});
      const fmt = (d: Date) => {
        const c = formatClockTime(d, settings.city.timezone, settings.numerals);
        return `${c.time} ${c.period}`;
      };
      return await showPersistentTimesNotification({
        cityName: settings.city.name,
        fajr: fmt(computed.times.fajr),
        sunrise: fmt(computed.times.sunrise),
        dhuhr: fmt(computed.times.dhuhr),
        maghrib: fmt(computed.times.maghrib),
        labels: {
          fajr: getPrayerLabel('fajr', settings.customPrayerLabels, true),
          sunrise: getPrayerLabel('sunrise', settings.customPrayerLabels, true),
          dhuhr: getPrayerLabel('dhuhr', settings.customPrayerLabels, true),
          maghrib: getPrayerLabel('maghrib', settings.customPrayerLabels, true),
        },
      });
    },
    [
      computed.times,
      settings.city.name,
      settings.city.timezone,
      settings.numerals,
      settings.customPrayerLabels,
    ]
  );

  // Also schedule an exact-millisecond timer for the next prayer so it fires right at :00.000
  useEffect(() => {
    const msUntilNext = nextPrayer.time.getTime() - Date.now();
    if (msUntilNext <= 0 || msUntilNext > 24 * 3600 * 1000) return;
    const timerId = window.setTimeout(() => {
      const exactNow = new Date();
      setNow(exactNow);
      checkAndTriggerAdhan(exactNow);
    }, msUntilNext);
    return () => window.clearTimeout(timerId);
  }, [nextPrayer.time, checkAndTriggerAdhan]);

  const hijri = useMemo(
    () => getHijriDate(now, settings.hijriOffset, settings.numerals),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [daySignature, settings.hijriOffset, settings.numerals]
  );

  const gregorianFormatted = useMemo(
    () => getGregorianFormatted(now, settings.numerals),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [daySignature, settings.numerals]
  );

  const dailySaying = useMemo(() => getDailySaying(now), [daySignature]);

  const upcomingReminder = useMemo(() => {
    let closest: {event: (typeof RELIGIOUS_EVENTS)[number]; daysLeft: number} | null = null;
    for (const event of RELIGIOUS_EVENTS) {
      const lead = settings.eventReminders[event.id];
      if (!lead) continue;
      const daysLeft = daysUntilHijriDate(hijri, event.month, event.day);
      if (daysLeft <= lead) {
        if (!closest || daysLeft < closest.daysLeft) {
          closest = {event, daysLeft};
        }
      }
    }
    return closest;
  }, [hijri, settings.eventReminders]);

  const handleNavigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleAddCustomDua = (item: DuaItem, initialText: string) => {
    setCustomDuas((prev) => [...prev, item]);
    if (initialText) {
      updateSettings({
        customTexts: {
          ...settings.customTexts,
          [item.id]: initialText,
        },
      });
    }
  };

  const handleDeleteCustomDua = (id: string) => {
    setCustomDuas((prev) => prev.filter((d) => d.id !== id));
    const nextTexts = {...settings.customTexts};
    delete nextTexts[id];
    updateSettings({
      customTexts: nextTexts,
      bookmarkedDuas: settings.bookmarkedDuas.filter((x) => x !== id),
    });
  };

  const handleAddCustomCity = (city: CityLocation) => {
    setCustomCities((prev) => [city, ...prev]);
    updateSettings({city});
  };

  const handleDeleteCustomCity = (id: string) => {
    setCustomCities((prev) => prev.filter((c) => c.id !== id));
    if (settings.city.id === id) {
      updateSettings({city: DEFAULT_CITY});
    }
  };

  const handleRestoreBackup = (data: {
    settings?: Partial<AppSettings>;
    tasbih?: TasbihState;
    customDuas?: DuaItem[];
    customCities?: CityLocation[];
  }) => {
    if (data.settings) {
      setSettings((prev) => ({
        ...DEFAULT_SETTINGS,
        ...prev,
        ...data.settings,
      }));
    }
    if (data.tasbih) setTasbih(data.tasbih);
    if (Array.isArray(data.customDuas)) setCustomDuas(data.customDuas);
    if (Array.isArray(data.customCities)) setCustomCities(data.customCities);
  };

  const toggleQuickTheme = () => {
    const isDarkNow = document.documentElement.classList.contains('dark');
    updateSettings({theme: isDarkNow ? 'light' : 'dark'});
  };

  const desktopNavItems: {id: AppRoute; label: string}[] = [
    {id: 'home', label: 'الرئيسية'},
    {id: 'prayers', label: 'الصلاة'},
    {id: 'duas', label: 'الأدعية'},
    {id: 'adhkar', label: 'الأذكار'},
    {id: 'tasbih', label: 'التسبيح'},
  ];

  const mobileTabItems: {
    id: AppRoute;
    label: string;
    icon: React.FC<{className?: string}>;
  }[] = [
    {id: 'home', label: 'الرئيسية', icon: Home},
    {id: 'prayers', label: 'الصلاة', icon: Clock},
    {id: 'duas', label: 'الأدعية', icon: BookOpen},
    {id: 'tasbih', label: 'التسبيح', icon: CircleDot},
    {id: 'qibla', label: 'القبلة', icon: Compass},
  ];

  return (
    <div className="min-h-screen bg-[#F6F7F4] dark:bg-[#071611] text-[#10241D] dark:text-[#EDF2EE] transition-colors">
      {/* Top Bar (strictly 3 zones on desktop, compact 48px on mobile) */}
      <header className="sticky top-0 z-30 h-12 sm:h-14 border-b border-[#0B3D2E]/10 dark:border-white/10 bg-[#FCFDFB]/92 dark:bg-[#071611]/92 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-display text-xl sm:text-2xl font-bold text-[#0B3D2E] dark:text-[#DFBE6F] whitespace-nowrap shrink-0"
          >
            حقيبة المؤمن
          </button>

          {/* Zone 2: Desktop clean text nav links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4D635B] dark:text-[#A9BCB4]">
            {desktopNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#0B3D2E] dark:hover:text-[#DFBE6F] ${
                  route === item.id
                    ? 'text-[#0B3D2E] dark:text-[#DFBE6F] font-bold underline decoration-[#C69B3C] decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single primary action area */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleQuickTheme}
              aria-label="تبديل الوضع الليلي والنهاري"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#3C524A] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/6 dark:hover:bg-white/8 transition-colors"
            >
              <Sun className="h-[18px] w-[18px] hidden dark:block" />
              <Moon className="h-[18px] w-[18px] block dark:hidden" />
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              aria-label="الإعدادات"
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                route === 'settings'
                  ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                  : 'text-[#3C524A] dark:text-[#BDD0C8] hover:bg-[#0B3D2E]/6 dark:hover:bg-white/8'
              }`}
            >
              <Settings className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Live Adhan Alert Banner (shown when modal is dismissed but audio stays active) */}
      {activeAdhanBanner && !activeAdhanBanner.modalOpen && (
        <div
          role="alert"
          className="bg-[#0B3D2E] border-b border-[#C69B3C]/60 text-white px-4 py-3"
        >
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() =>
                setActiveAdhanBanner((prev) => (prev ? {...prev, modalOpen: true} : null))
              }
              className="flex items-center gap-2.5 text-right text-sm font-semibold min-w-0"
            >
              <img
                src="/pwa-192x192.png"
                alt=""
                className="h-7 w-7 rounded-lg shrink-0"
              />
              <span className="truncate">
                حان الآن وقت {activeAdhanBanner.label} · {activeAdhanBanner.timeText}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAdhanAudio();
                setActiveAdhanBanner(null);
              }}
              aria-label="إيقاف التنبيه"
              className="inline-flex items-center gap-1 rounded-lg bg-[#C69B3C] text-[#071A14] px-3 py-1.5 text-xs font-bold hover:bg-[#DFBE6F] whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              <span>إيقاف الأذان</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-attention Adhan Alert Modal (appears right as Adhan enters) */}
      {activeAdhanBanner?.modalOpen && (
        <AdhanAlertModal
          prayerKey={activeAdhanBanner.prayer}
          label={activeAdhanBanner.label}
          cityName={settings.city.name}
          timeText={activeAdhanBanner.timeText}
          voiceName={
            (
              ADHAN_VOICE_OPTIONS.find((v) => v.id === settings.selectedAdhanVoice) ??
              ADHAN_VOICE_OPTIONS[0]
            ).name
          }
          isTest={activeAdhanBanner.isTest}
          onStopAndClose={() => {
            stopAdhanAudio();
            setActiveAdhanBanner(null);
          }}
          onDismissOnly={() =>
            setActiveAdhanBanner((prev) => (prev ? {...prev, modalOpen: false} : null))
          }
        />
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-24 lg:pb-12">
        {route === 'home' && (
          <HomeView
            settings={settings}
            gregorianFormatted={gregorianFormatted}
            hijri={hijri}
            prayerTimes={computed.times}
            nextPrayer={nextPrayer}
            activePeriod={activePeriod}
            dailySaying={dailySaying}
            upcomingReminder={upcomingReminder}
            todayTasbihCount={tasbih.todayCompletions}
            onNavigate={handleNavigate}
            onTogglePersistentBar={handleTogglePersistentBar}
          />
        )}
        {route === 'prayers' && (
          <PrayersView
            settings={settings}
            computed={computed}
            nextPrayer={nextPrayer}
            activePeriod={activePeriod}
            customCities={customCities}
            onUpdateSettings={updateSettings}
            onAddCustomCity={handleAddCustomCity}
            onDeleteCustomCity={handleDeleteCustomCity}
            onOpenSettings={() => handleNavigate('settings')}
            onTestAdhan={handleTestAdhan}
            onTogglePersistentBar={handleTogglePersistentBar}
          />
        )}
        {route === 'duas' && (
          <DuasView
            settings={settings}
            customDuas={customDuas}
            onUpdateSettings={updateSettings}
            onAddCustomDua={handleAddCustomDua}
            onDeleteCustomDua={handleDeleteCustomDua}
          />
        )}
        {route === 'adhkar' && (
          <AdhkarView
            settings={settings}
            onUpdateSettings={updateSettings}
            onNavigate={handleNavigate}
          />
        )}
        {route === 'tasbih' && (
          <TasbihView
            settings={settings}
            tasbih={tasbih}
            onChangeTasbih={setTasbih}
            onUpdateSettings={updateSettings}
          />
        )}
        {route === 'qibla' && (
          <QiblaView settings={settings} onUpdateSettings={updateSettings} />
        )}
        {route === 'events' && (
          <EventsView
            settings={settings}
            hijri={hijri}
            onUpdateSettings={updateSettings}
          />
        )}
        {route === 'sayings' && (
          <SayingsView settings={settings} onUpdateSettings={updateSettings} />
        )}
        {route === 'settings' && (
          <SettingsView
            settings={settings}
            prayerTimes={computed.times}
            tasbih={tasbih}
            customDuas={customDuas}
            customCities={customCities}
            onUpdateSettings={updateSettings}
            onRestoreBackup={handleRestoreBackup}
          />
        )}
      </main>

      {/* Fixed Bottom Tab Bar (Mobile / Tablet — 64px height) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#0B3D2E]/10 dark:border-white/10 bg-[#FCFDFB]/95 dark:bg-[#071611]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {mobileTabItems.map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavigate(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[48px] transition-colors ${
                  active
                    ? 'text-[#0B3D2E] dark:text-[#DFBE6F] font-bold'
                    : 'text-[#61766E] dark:text-[#96ABA2]'
                }`}
              >
                <Icon className="h-[22px] w-[22px]" />
                <span className="text-[11px] leading-none whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
