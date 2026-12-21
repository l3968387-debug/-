import React, {useMemo, useState} from 'react';
import {
  Bell,
  BellOff,
  Crosshair,
  MapPin,
  Plus,
  Search,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {CITIES} from '../data/cities';
import {SHIA_ADHAN_LINES, SHIA_ADHAN_SOURCE} from '../data/adhan';
import type {AppSettings, CalculationMethodId, CityLocation, PrayerKey} from '../types';
import {
  CALCULATION_METHODS,
  getPrayerLabel,
  type ActivePrayerPeriod,
  type ComputedPrayerTimes,
  type NextPrayerInfo,
} from '../utils/prayerTimes';
import {formatClockTime, formatCountdown, formatDigits} from '../utils/numerals';
import {
  ADHAN_VOICE_OPTIONS,
  playAdhanOrChime,
  stopAdhanAudio,
} from '../utils/audio';
import {AdhanVoicePicker} from './AdhanVoicePicker';
import {PersistentTimesBarCard} from './PersistentTimesBarCard';
import {PrayerAdjustPanel} from './PrayerAdjustPanel';
import {
  ADHAN_BANNERS,
  getNotificationPermission,
  isInsideEmbeddedFrame,
  requestNotificationPermission,
  type NotificationPermissionState,
} from '../utils/notifications';

interface PrayersViewProps {
  settings: AppSettings;
  computed: ComputedPrayerTimes;
  nextPrayer: NextPrayerInfo;
  activePeriod: ActivePrayerPeriod;
  customCities: CityLocation[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddCustomCity: (city: CityLocation) => void;
  onDeleteCustomCity: (id: string) => void;
  onOpenSettings: () => void;
  onTestAdhan: (prayerKey?: PrayerKey) => Promise<boolean>;
  onTogglePersistentBar: (enable: boolean) => Promise<boolean>;
}

const ALL_GOVERNORATES_VALUE = '__all__';
const OTHER_GOVERNORATE_VALUE = '__other__';

export const PrayersView: React.FC<PrayersViewProps> = ({
  settings,
  computed,
  nextPrayer,
  activePeriod,
  customCities,
  onUpdateSettings,
  onAddCustomCity,
  onDeleteCustomCity,
  onOpenSettings,
  onTestAdhan,
  onTogglePersistentBar,
}) => {
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [governorateFilter, setGovernorateFilter] = useState<string>(ALL_GOVERNORATES_VALUE);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [newCityGov, setNewCityGov] = useState<string>(
    settings.city.governorate || 'محافظة النجف الأشرف'
  );
  const [newCityCustomGov, setNewCityCustomGov] = useState('');
  const [newCityLat, setNewCityLat] = useState('');
  const [newCityLng, setNewCityLng] = useState('');
  const [capturingGps, setCapturingGps] = useState(false);
  const [addCityError, setAddCityError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [isPlayingAdhan, setIsPlayingAdhan] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermissionState>(() =>
    getNotificationPermission()
  );
  const [notifStatusMsg, setNotifStatusMsg] = useState<string | null>(null);
  const [adjustPanelOpen, setAdjustPanelOpen] = useState(false);

  const methodSpec = CALCULATION_METHODS[settings.method];

  const allCities = useMemo(
    () => [...customCities, ...CITIES],
    [customCities]
  );

  const governorateOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of allCities) {
      const label = c.governorate || c.country;
      if (label && !seen.has(label)) {
        seen.add(label);
        list.push(label);
      }
    }
    return list;
  }, [allCities]);

  const builtInGovernorates = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const c of CITIES) {
      const label = c.governorate || c.country;
      if (label && !seen.has(label)) {
        seen.add(label);
        list.push(label);
      }
    }
    return list;
  }, []);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    return allCities.filter((c) => {
      const gov = c.governorate || c.country;
      if (governorateFilter !== ALL_GOVERNORATES_VALUE && gov !== governorateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        gov.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    });
  }, [allCities, citySearch, governorateFilter]);

  const resetAddForm = () => {
    setNewCityName('');
    setNewCityLat('');
    setNewCityLng('');
    setNewCityCustomGov('');
    setAddCityError(null);
    setCapturingGps(false);
  };

  const handleOpenCityPicker = () => {
    const fallbackGov =
      settings.city.governorate && builtInGovernorates.includes(settings.city.governorate)
        ? settings.city.governorate
        : 'محافظة النجف الأشرف';
    setNewCityGov(fallbackGov);
    setCityPickerOpen(true);
  };

  const handleCloseCityPicker = () => {
    setCityPickerOpen(false);
    setCitySearch('');
    setShowAddForm(false);
    resetAddForm();
  };

  const handleCaptureGpsForForm = () => {
    if (!navigator.geolocation) {
      setAddCityError('المتصفح لا يدعم تحديد الإحداثيات تلقائياً.');
      return;
    }
    setCapturingGps(true);
    setAddCityError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setNewCityLat(pos.coords.latitude.toFixed(4));
        setNewCityLng(pos.coords.longitude.toFixed(4));
        setCapturingGps(false);
      },
      () => {
        setCapturingGps(false);
        setAddCityError('تعذّر التقاط الموقع. يمكنك إدخال الإحداثيات يدوياً أو تركها فارغة.');
      },
      {enableHighAccuracy: true, timeout: 10000}
    );
  };

  const handleSaveCustomCity = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newCityName.trim();
    if (!trimmedName) {
      setAddCityError('يرجى كتابة اسم القضاء أو المدينة.');
      return;
    }

    const isOtherGov = newCityGov === OTHER_GOVERNORATE_VALUE;
    const govLabel = isOtherGov ? newCityCustomGov.trim() : newCityGov;
    if (isOtherGov && !govLabel) {
      setAddCityError('يرجى كتابة اسم المحافظة أو المنطقة.');
      return;
    }

    const referenceCity =
      CITIES.find((c) => (c.governorate || c.country) === govLabel) ??
      settings.city ??
      CITIES[0];

    const hasLat = newCityLat.trim() !== '';
    const hasLng = newCityLng.trim() !== '';
    if (hasLat !== hasLng) {
      setAddCityError('يرجى إدخال خط العرض وخط الطول معاً أو ترك الحقلين فارغين.');
      return;
    }

    let latitude = referenceCity.latitude;
    let longitude = referenceCity.longitude;
    if (hasLat && hasLng) {
      const parsedLat = Number(newCityLat.trim());
      const parsedLng = Number(newCityLng.trim());
      if (
        !Number.isFinite(parsedLat) ||
        !Number.isFinite(parsedLng) ||
        parsedLat < -90 ||
        parsedLat > 90 ||
        parsedLng < -180 ||
        parsedLng > 180
      ) {
        setAddCityError('قيم الإحداثيات غير صالحة. يرجى التحقق منها.');
        return;
      }
      latitude = parsedLat;
      longitude = parsedLng;
    }

    const customCity: CityLocation = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      governorate: govLabel,
      country: isOtherGov ? 'موقع مضاف' : referenceCity.country,
      latitude,
      longitude,
      timezone: isOtherGov
        ? Intl.DateTimeFormat().resolvedOptions().timeZone || referenceCity.timezone
        : referenceCity.timezone,
      isCustom: true,
    };

    onAddCustomCity(customCity);
    setLocationMessage(`تمت إضافة واختيار «${customCity.name}» بنجاح.`);
    handleCloseCityPicker();
  };

  const handleTogglePrayerAlert = async (key: PrayerKey) => {
    const nextValue = !settings.prayerAlerts[key];
    onUpdateSettings({
      prayerAlerts: {
        ...settings.prayerAlerts,
        [key]: nextValue,
      },
    });
    if (nextValue && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore
      }
    }
  };

  const handleAutoLocate = () => {
    if (!navigator.geolocation) {
      setLocationMessage('المتصفح لا يدعم تحديد الموقع تلقائياً. يمكنك اختيار المدينة يدوياً.');
      return;
    }
    setLocating(true);
    setLocationMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || settings.city.timezone;
        const autoCity: CityLocation = {
          id: 'auto-gps',
          name: 'موقعي الحالي',
          country: `${pos.coords.latitude.toFixed(2)}°، ${pos.coords.longitude.toFixed(2)}°`,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timezone: tz,
          isAuto: true,
        };
        onUpdateSettings({city: autoCity});
        setLocating(false);
        setLocationMessage('تم تحديث الموقع والإحداثيات بنجاح.');
      },
      () => {
        setLocating(false);
        setLocationMessage('تعذّر الوصول إلى الموقع. تأكد من منح الإذن أو اختر المدينة يدوياً.');
      },
      {enableHighAccuracy: true, timeout: 10000}
    );
  };

  const selectedVoiceOption =
    ADHAN_VOICE_OPTIONS.find((v) => v.id === settings.selectedAdhanVoice) ??
    ADHAN_VOICE_OPTIONS[0];

  const handleTogglePlayAdhan = async () => {
    if (isPlayingAdhan) {
      stopAdhanAudio();
      setIsPlayingAdhan(false);
      return;
    }
    setIsPlayingAdhan(true);
    const remoteUrl =
      settings.selectedAdhanVoice !== 'chime'
        ? settings.adhanVoices[settings.selectedAdhanVoice]?.remoteUrl
        : undefined;
    try {
      await playAdhanOrChime(
        settings.adhanVolume,
        settings.selectedAdhanVoice,
        () => setIsPlayingAdhan(false),
        remoteUrl
      );
    } catch {
      setIsPlayingAdhan(false);
    }
  };

  const sunsetClock = formatClockTime(
    computed.sunset,
    settings.city.timezone,
    settings.numerals
  );
  const asrRefClock = formatClockTime(
    computed.times.asr,
    settings.city.timezone,
    settings.numerals
  );
  const ishaRefClock = formatClockTime(
    computed.times.isha,
    settings.city.timezone,
    settings.numerals
  );
  const midnightClock = formatClockTime(
    computed.jafariMidnight,
    settings.city.timezone,
    settings.numerals
  );
  const nextPrayerClock = formatClockTime(
    nextPrayer.time,
    settings.city.timezone,
    settings.numerals
  );

  const scheduleRows: Array<{
    key: PrayerKey | 'sunset';
    title: string;
    subtitle: string;
    refNote?: string;
    time: Date;
    isAlertable: boolean;
    isActiveWindow: boolean;
    isNext: boolean;
    isSubtle?: boolean;
  }> = [
    {
      key: 'fajr',
      title: getPrayerLabel('fajr', settings.customPrayerLabels),
      subtitle: 'بداية وقت الفجر الصادق والإمساك',
      time: computed.times.fajr,
      isAlertable: true,
      isActiveWindow: activePeriod.id === 'fajr',
      isNext: nextPrayer.key === 'fajr' && !nextPrayer.isTomorrow,
    },
    {
      key: 'sunrise',
      title: getPrayerLabel('sunrise', settings.customPrayerLabels),
      subtitle: 'نهاية وقت صلاة الصبح',
      time: computed.times.sunrise,
      isAlertable: true,
      isActiveWindow: false,
      isNext: nextPrayer.key === 'sunrise' && !nextPrayer.isTomorrow,
      isSubtle: true,
    },
    {
      key: 'dhuhr',
      title: getPrayerLabel('dhuhr', settings.customPrayerLabels),
      subtitle: 'يدخل وقت الظهر عند الزوال، وتُصلّى العصر بعده مباشرةً',
      refNote: `وقت فضيلة العصر (ظل المثل): ${asrRefClock.time} ${asrRefClock.period}`,
      time: computed.times.dhuhr,
      isAlertable: true,
      isActiveWindow: activePeriod.id === 'dhuhrain',
      isNext: nextPrayer.key === 'dhuhr' && !nextPrayer.isTomorrow,
    },
    {
      key: 'sunset',
      title: 'الغروب الشرعي',
      subtitle: 'سقوط قرص الشمس — بداية احتياط ذهاب الحمرة المشرقية',
      time: computed.sunset,
      isAlertable: false,
      isActiveWindow: activePeriod.id === 'sunset_wait',
      isNext: false,
      isSubtle: true,
    },
    {
      key: 'maghrib',
      title: getPrayerLabel('maghrib', settings.customPrayerLabels),
      subtitle: 'يدخل وقت المغرب بعد ذهاب الحمرة المشرقية، وتُصلّى العشاء بعده مباشرةً',
      refNote: `انقضاء الشفق (١٤°): ${ishaRefClock.time} ${ishaRefClock.period}`,
      time: computed.times.maghrib,
      isAlertable: true,
      isActiveWindow: activePeriod.id === 'maghribain',
      isNext: nextPrayer.key === 'maghrib' && !nextPrayer.isTomorrow,
    },
  ];

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header & Location Bar */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
              أوقات الصلاة والأذان
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#546A62] dark:text-[#A4B7AF]">
              <span className="inline-flex items-center gap-1 font-medium text-[#0B3D2E] dark:text-[#DFBE6F]">
                <MapPin className="h-3.5 w-3.5" />
                {settings.city.name}
                {settings.city.governorate && settings.city.governorate !== settings.city.name
                  ? ` · ${settings.city.governorate}`
                  : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>{methodSpec.name}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAutoLocate}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#071A14] hover:bg-[#135340] dark:hover:bg-[#DFBE6F] transition-colors min-h-[44px] disabled:opacity-60 whitespace-nowrap"
            >
              <Crosshair className="h-4 w-4" />
              <span>{locating ? 'جاري التحديد...' : 'تحديد موقعي'}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCityPicker}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#EDF2EE] hover:bg-[#0B3D2E]/5 dark:hover:bg-white/5 transition-colors min-h-[44px] whitespace-nowrap"
            >
              <MapPin className="h-4 w-4" />
              <span>اختيار المدينة / القضاء</span>
            </button>
          </div>
        </div>

        {locationMessage && (
          <p className="mt-3 text-xs text-[#0B3D2E] dark:text-[#DFBE6F] bg-[#0B3D2E]/6 dark:bg-[#C69B3C]/12 rounded-xl px-3.5 py-2">
            {locationMessage}
          </p>
        )}

        {/* Next prayer & active period summary strip */}
        <div className="mt-5 rounded-2xl bg-[#0B3D2E] text-white px-5 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#DFBE6F]">
                الوقت القادم{nextPrayer.isTomorrow ? ' (غداً)' : ''} ·{' '}
                <span className="tabular-nums">
                  {nextPrayerClock.time} {nextPrayerClock.period}
                </span>
              </div>
              <div className="font-display text-2xl font-bold mt-0.5">{nextPrayer.label}</div>
            </div>
            <div className="text-left">
              <div className="text-2xl sm:text-3xl font-bold tabular-nums">
                {formatCountdown(nextPrayer.remainingSeconds, settings.numerals)}
              </div>
              <div className="text-[11px] text-white/75">متبقي على دخول الوقت</div>
            </div>
          </div>
          <div className="pt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#DFBE6F]">
              الحالة الآن: {activePeriod.label}
            </span>
            <span className="text-white/75">{activePeriod.hint}</span>
          </div>
        </div>

        {/* Quick Calculation Method Switcher */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(['iraq', 'tehran', 'sistani', 'custom'] as CalculationMethodId[]).map((id) => {
            const spec = CALCULATION_METHODS[id];
            const active = settings.method === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({method: id})}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors min-h-[40px] border whitespace-nowrap ${
                  active
                    ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                    : 'bg-[#F6F7F4] dark:bg-[#081712] border-[#0B3D2E]/10 dark:border-white/10 text-[#3C524A] dark:text-[#BDD0C8]'
                }`}
              >
                {spec.shortName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Layout grid on desktop: times list + Adhan panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ja'fari Prayer Times List */}
        <section className="lg:col-span-6 rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-[#0B3D2E]/8 dark:border-white/8">
            <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
              المواقيت اليومية (المذهب الجعفري)
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAdjustPanelOpen((prev) => !prev)}
                className="text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:underline whitespace-nowrap"
              >
                {adjustPanelOpen ? 'إخفاء الضبط' : 'ضبط الوقت والأسماء'}
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-xs font-medium text-[#5B7068] dark:text-[#9CB1A8] hover:underline whitespace-nowrap"
              >
                الإعدادات
              </button>
            </div>
          </div>

          {adjustPanelOpen && (
            <div className="px-5 py-4 border-b border-[#0B3D2E]/8 dark:border-white/8 bg-[#FCFDFB] dark:bg-[#0B1D17]">
              <PrayerAdjustPanel
                settings={settings}
                prayerTimes={computed.times}
                onUpdateSettings={onUpdateSettings}
              />
            </div>
          )}

          <div className="divide-y divide-[#0B3D2E]/8 dark:divide-white/8">
            {scheduleRows.map((row) => {
              const clock =
                row.key === 'sunset'
                  ? sunsetClock
                  : formatClockTime(row.time, settings.city.timezone, settings.numerals);
              const alertOn = row.isAlertable ? settings.prayerAlerts[row.key as PrayerKey] : false;
              const offset = row.isAlertable ? settings.prayerOffsets[row.key as PrayerKey] : 0;

              return (
                <div
                  key={row.key}
                  className={`flex items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                    row.isNext
                      ? 'bg-[#C69B3C]/12 dark:bg-[#C69B3C]/16'
                      : row.isActiveWindow
                      ? 'bg-[#0B3D2E]/5 dark:bg-[#C69B3C]/8'
                      : row.isSubtle
                      ? 'bg-[#F8F9F6] dark:bg-[#0A1C16]'
                      : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span
                        className={`font-bold ${
                          row.isSubtle ? 'text-sm' : 'text-base'
                        } ${
                          row.isNext || row.isActiveWindow
                            ? 'text-[#0B3D2E] dark:text-[#DFBE6F]'
                            : row.isSubtle
                            ? 'text-[#3C524A] dark:text-[#C0D1C9]'
                            : 'text-[#10241D] dark:text-[#EDF2EE]'
                        }`}
                      >
                        {row.title}
                      </span>
                      {row.isNext && (
                        <span className="text-xs font-medium text-[#9E7928] dark:text-[#DFBE6F]">
                          · القادم
                        </span>
                      )}
                      {row.isActiveWindow && (
                        <span className="text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F]">
                          · الوقت الحالي
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-5 text-[#5B7068] dark:text-[#9CB1A8]">
                      {row.subtitle}
                    </div>
                    {row.refNote && (
                      <div className="text-[11px] text-[#7A8E86] dark:text-[#86A096]">
                        {row.refNote}
                      </div>
                    )}
                    {offset !== 0 && (
                      <div className="text-[11px] text-[#9E7928] dark:text-[#DFBE6F]">
                        تعديل يدوي: {formatDigits(`${offset > 0 ? '+' : ''}${offset}`, settings.numerals)} د
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-bold tabular-nums ${
                        row.isSubtle
                          ? 'text-base text-[#3C524A] dark:text-[#DCE6E0]'
                          : 'text-lg text-[#0B3D2E] dark:text-[#F0F4F1]'
                      }`}
                    >
                      {clock.time}{' '}
                      <span className="text-xs font-medium text-[#5B7068] dark:text-[#9CB1A8]">
                        {clock.period}
                      </span>
                    </span>
                    {row.isAlertable ? (
                      <button
                        type="button"
                        onClick={() => void handleTogglePrayerAlert(row.key as PrayerKey)}
                        aria-label={
                          alertOn
                            ? `إيقاف تنبيه ${getPrayerLabel(row.key as PrayerKey, settings.customPrayerLabels)}`
                            : `تفعيل تنبيه ${getPrayerLabel(row.key as PrayerKey, settings.customPrayerLabels)}`
                        }
                        className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
                          alertOn
                            ? 'bg-[#0B3D2E]/10 dark:bg-[#C69B3C]/20 text-[#0B3D2E] dark:text-[#DFBE6F]'
                            : 'text-[#8CA098] hover:bg-black/5 dark:hover:bg-white/5'
                        }`}
                      >
                        {alertOn ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
                      </button>
                    ) : (
                      <div className="w-[44px]" aria-hidden="true" />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Ja'fari Midnight */}
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-[#F6F7F4] dark:bg-[#091A14]">
              <div>
                <div className="text-sm font-semibold text-[#3C524A] dark:text-[#C0D1C9]">
                  منتصف الليل الشرعي
                </div>
                <div className="text-[11px] text-[#5B7068] dark:text-[#94ABA1]">
                  المنتصف بين الغروب والفجر (آخر الوقت الاختياري للمغرب والعشاء)
                </div>
              </div>
              <span className="text-base font-bold tabular-nums text-[#3C524A] dark:text-[#DCE6E0] pl-[52px]">
                {midnightClock.time}{' '}
                <span className="text-xs font-normal">{midnightClock.period}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Adhan Notifications, Audio & Full Text */}
        <section className="lg:col-span-6 space-y-6">
          {/* Phone Notification Control Card */}
          <div className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3.5">
              <img
                src="/pwa-192x192.png"
                alt="شعار حقيبة المؤمن"
                className="h-12 w-12 rounded-2xl border border-[#C69B3C]/40 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-2xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                  إشعارات الأذان وشريط المواقيت على الهاتف
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-[#546A62] dark:text-[#9CB1A8]">
                  ثبّت شريط المواقيت الأربعة (الصبح · الشروق · الظهر · المغرب) في شريط إشعارات الهاتف بنفس تصميم حقيبة المؤمن.
                </p>
              </div>
            </div>

            {/* Live Preview matching the Android persistent prayer-times notification bar */}
            <div className="space-y-2.5">
              <PersistentTimesBarCard
                cityName={settings.city.name}
                timezone={settings.city.timezone}
                numerals={settings.numerals}
                times={computed.times}
                nextKey={nextPrayer.key}
                isTomorrow={nextPrayer.isTomorrow}
                customLabels={settings.customPrayerLabels}
              />

              <button
                type="button"
                onClick={async () => {
                  const nextState = !settings.showPersistentTimesNotif;
                  const pinned = await onTogglePersistentBar(nextState);
                  const latest = getNotificationPermission();
                  setNotifPermission(latest);
                  if (!nextState) {
                    setNotifStatusMsg('تم إخفاء شريط المواقيت الدائم من إشعارات الهاتف.');
                  } else if (pinned) {
                    setNotifStatusMsg('تم تثبيت شريط المواقيت! اسحب شريط الإشعارات من أعلى الهاتف لتراه.');
                  } else if (isInsideEmbeddedFrame()) {
                    setNotifStatusMsg(
                      'المعاينة الحالية داخل إطار لا يسمح بإشعارات النظام. افتح رابط التطبيق المنشور في متصفح Chrome على هاتفك (أو ثبّته على الشاشة الرئيسية) ثم اضغط هذا الزر واسمح بالإشعارات.'
                    );
                  } else if (latest === 'denied') {
                    setNotifStatusMsg(
                      'الإشعارات محظورة في المتصفح: اضغط أيقونة القفل بجانب الرابط ← الأذونات ← الإشعارات ← سماح.'
                    );
                  } else {
                    setNotifStatusMsg('لتثبيت الشريط في إشعارات الهاتف، اضغط «سماح» عند ظهور طلب إذن الإشعارات.');
                  }
                }}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold min-h-[46px] transition-colors ${
                  settings.showPersistentTimesNotif
                    ? 'border border-[#0B3D2E]/25 dark:border-[#DFBE6F]/40 bg-[#0B3D2E]/6 dark:bg-[#C69B3C]/12 text-[#0B3D2E] dark:text-[#DFBE6F]'
                    : 'bg-[#0B3D2E] dark:bg-[#C69B3C] text-white dark:text-[#071A14]'
                }`}
              >
                <Bell className="h-4 w-4" />
                <span>
                  {settings.showPersistentTimesNotif
                    ? 'إيقاف شريط المواقيت الدائم على الهاتف'
                    : 'تثبيت شريط المواقيت الدائم على الهاتف'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-3.5 py-2.5 rounded-xl bg-[#F6F7F4] dark:bg-[#081712]">
              <span className="text-[#4D635B] dark:text-[#A9BCB4]">حالة الإشعارات:</span>
              <span
                className={`font-bold ${
                  notifPermission === 'granted'
                    ? 'text-[#0B3D2E] dark:text-[#DFBE6F]'
                    : notifPermission === 'denied'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-[#9E7928] dark:text-[#DFBE6F]'
                }`}
              >
                {notifPermission === 'granted'
                  ? 'مفعّلة وجاهزة'
                  : notifPermission === 'denied'
                  ? 'محظورة — اسمح بها من إعدادات المتصفح'
                  : notifPermission === 'unsupported'
                  ? 'غير مدعومة في هذا المتصفح'
                  : 'غير مفعّلة بعد'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={async () => {
                    const perm = await requestNotificationPermission();
                    setNotifPermission(perm);
                    setNotifStatusMsg(
                      perm === 'granted'
                        ? 'تم تفعيل إشعارات الأذان بنجاح.'
                        : 'لم يتم منح إذن الإشعارات. يمكنك تفعيله من إعدادات المتصفح للموقع.'
                    );
                  }}
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#071A14] min-h-[44px]"
                >
                  <Bell className="h-4 w-4" />
                  <span>تفعيل إشعارات الأذان</span>
                </button>
              )}

              <button
                type="button"
                onClick={async () => {
                  const shown = await onTestAdhan();
                  const latest = getNotificationPermission();
                  setNotifPermission(latest);
                  setNotifStatusMsg(
                    shown
                      ? 'تم إرسال إشعار الأذان بشعاره وصورته إلى شريط الهاتف الآن.'
                      : 'ظهر تنبيه الأذان داخل التطبيق؛ لتظهير الإشعار بشريط الهاتف امنح إذن الإشعارات أولاً.'
                  );
                }}
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/5 dark:hover:bg-white/5 min-h-[44px]"
              >
                <Volume2 className="h-4 w-4" />
                <span>تجربة إشعار الأذان الآن</span>
              </button>
            </div>

            {/* Visual Preview of the 3 Prayer Adhan Banners */}
            <div className="pt-2 space-y-2.5 border-t border-[#0B3D2E]/8 dark:border-white/8">
              <div className="text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9]">
                شعارات وصور الأذانات (اضغط لأي وقت لمعاينته وسماعه):
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    {key: 'fajr' as const, label: 'أذان الصبح', img: ADHAN_BANNERS.fajr},
                    {key: 'dhuhr' as const, label: 'الظهرين', img: ADHAN_BANNERS.dhuhr},
                    {key: 'maghrib' as const, label: 'المغرب والعشاء', img: ADHAN_BANNERS.maghrib},
                  ] as const
                ).map((item) => {
                  const tClock = formatClockTime(
                    computed.times[item.key],
                    settings.city.timezone,
                    settings.numerals
                  );
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={async () => {
                        const shown = await onTestAdhan(item.key);
                        setNotifPermission(getNotificationPermission());
                        setNotifStatusMsg(
                          shown
                            ? `تم إرسال إشعار ${item.label} بشعاره وصورته إلى الهاتف.`
                            : `تم عرض شعار ${item.label} داخل التطبيق؛ فعّل إذن الإشعارات ليظهر في شريط الهاتف.`
                        );
                      }}
                      className="group relative overflow-hidden rounded-2xl border border-[#0B3D2E]/12 dark:border-white/12 text-right focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                    >
                      <div className="relative h-20 w-full">
                        <img
                          src={item.img}
                          alt={item.label}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10"
                        />
                        <img
                          src="/pwa-192x192.png"
                          alt=""
                          className="absolute top-1.5 right-1.5 h-5 w-5 rounded-md border border-[#DFBE6F]/60 shadow"
                        />
                        <div className="absolute bottom-1.5 right-2 left-2 text-white">
                          <div className="text-[11px] font-bold leading-tight truncate">
                            {item.label}
                          </div>
                          <div className="text-[10px] text-[#DFBE6F] tabular-nums leading-tight">
                            {tClock.time} {tClock.period}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {notifStatusMsg && (
              <p className="text-xs leading-5 text-[#0B3D2E] dark:text-[#DFBE6F]">
                {notifStatusMsg}
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#0B3D2E]/8 dark:border-white/8">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                  صوت المؤذن
                </h2>
                <p className="mt-0.5 text-xs text-[#546A62] dark:text-[#9CB1A8]">
                  المُختار حالياً: {selectedVoiceOption.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleTogglePlayAdhan()}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold min-h-[44px] transition-colors whitespace-nowrap ${
                  isPlayingAdhan
                    ? 'bg-red-700 text-white'
                    : 'bg-[#0B3D2E] dark:bg-[#C69B3C] text-white dark:text-[#071A14]'
                }`}
              >
                {isPlayingAdhan ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                <span>{isPlayingAdhan ? 'إيقاف الصوت' : 'تشغيل الأذان'}</span>
              </button>
            </div>

            <AdhanVoicePicker
              settings={settings}
              onUpdateSettings={onUpdateSettings}
            />
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-5">
            <div className="pb-4 border-b border-[#0B3D2E]/8 dark:border-white/8">
              <h2 className="font-display text-2xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                نص الأذان الشيعي الكامل
              </h2>
            </div>

          <div className="space-y-3">
            {SHIA_ADHAN_LINES.map((line, idx) => (
              <div
                key={`${line.text}-${idx}`}
                className="flex items-start justify-between gap-4 py-2 border-b border-dashed border-[#0B3D2E]/10 dark:border-white/10 last:border-b-0"
              >
                <div className="min-w-0">
                  <div className="font-display text-xl sm:text-2xl leading-relaxed text-[#10241D] dark:text-[#F0F4F1]">
                    {line.text}
                  </div>
                  {line.note && (
                    <div className="mt-1 text-[11px] leading-5 text-[#9E7928] dark:text-[#DFBE6F]">
                      {line.note}
                    </div>
                  )}
                </div>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-[#5B7068] dark:text-[#A0B4AC] pt-2">
                  ({formatDigits(line.count, settings.numerals)} مرات)
                </span>
              </div>
            ))}
          </div>

            <p className="text-xs leading-6 text-[#5B7068] dark:text-[#9CB1A8] pt-2">
              {SHIA_ADHAN_SOURCE}
            </p>
          </div>
        </section>
      </div>

      {/* City & District Picker Sheet */}
      {cityPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[88vh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#0B3D2E]/10 dark:border-white/10">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                  اختيار المدينة أو القضاء
                </h3>
                <p className="text-[11px] text-[#5B7068] dark:text-[#9CB1A8]">
                  يشمل جميع المحافظات والأقضية مع إمكانية إضافة أي قضاء جديد
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseCityPicker}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4D635B] dark:text-[#A9BCB4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search, Governorate Filter & Add Button */}
            <div className="px-5 py-3 space-y-2.5 border-b border-[#0B3D2E]/8 dark:border-white/8">
              <div className="relative">
                <Search className="h-4 w-4 text-[#6B7F77] absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="ابحث باسم القضاء أو المدينة أو المحافظة..."
                  className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] pr-10 pl-4 py-2.5 text-sm text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={governorateFilter}
                  onChange={(e) => setGovernorateFilter(e.target.value)}
                  aria-label="تصفية حسب المحافظة أو الدولة"
                  className="flex-1 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-3 py-2.5 text-xs font-medium text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C] min-h-[44px]"
                >
                  <option value={ALL_GOVERNORATES_VALUE}>جميع المحافظات والدول</option>
                  {governorateOptions.map((gov) => (
                    <option key={gov} value={gov}>
                      {gov}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    if (showAddForm) {
                      setShowAddForm(false);
                      resetAddForm();
                    } else {
                      if (
                        governorateFilter !== ALL_GOVERNORATES_VALUE &&
                        builtInGovernorates.includes(governorateFilter)
                      ) {
                        setNewCityGov(governorateFilter);
                      }
                      setShowAddForm(true);
                    }
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold min-h-[44px] transition-colors whitespace-nowrap ${
                    showAddForm
                      ? 'bg-[#0B3D2E]/10 dark:bg-white/10 text-[#0B3D2E] dark:text-[#EDF2EE]'
                      : 'bg-[#0B3D2E] dark:bg-[#C69B3C] text-white dark:text-[#071A14]'
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  <span>{showAddForm ? 'إلغاء الإضافة' : 'إضافة قضاء أو مدينة'}</span>
                </button>
              </div>
            </div>

            {/* Inline Add Custom District Form */}
            {showAddForm && (
              <form
                onSubmit={handleSaveCustomCity}
                className="px-5 py-4 space-y-3 bg-[#F6F7F4] dark:bg-[#081712] border-b border-[#0B3D2E]/10 dark:border-white/10 overflow-y-auto max-h-[55vh]"
              >
                <div className="text-xs font-bold text-[#0B3D2E] dark:text-[#DFBE6F]">
                  إضافة قضاء أو ناحية أو مدينة جديدة
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#4D635B] dark:text-[#A9BCB4]">
                    اسم القضاء أو المدينة *
                  </span>
                  <input
                    type="text"
                    value={newCityName}
                    onChange={(e) => setNewCityName(e.target.value)}
                    placeholder="مثال: قضاء النصر أو ناحية الفهود..."
                    className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3.5 py-2.5 text-sm text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#4D635B] dark:text-[#A9BCB4]">
                    المحافظة أو المنطقة
                  </span>
                  <select
                    value={newCityGov}
                    onChange={(e) => setNewCityGov(e.target.value)}
                    className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3.5 py-2.5 text-sm text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  >
                    {builtInGovernorates.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                    <option value={OTHER_GOVERNORATE_VALUE}>محافظة أو منطقة أخرى...</option>
                  </select>
                </label>

                {newCityGov === OTHER_GOVERNORATE_VALUE && (
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#4D635B] dark:text-[#A9BCB4]">
                      اسم المحافظة أو المنطقة *
                    </span>
                    <input
                      type="text"
                      value={newCityCustomGov}
                      onChange={(e) => setNewCityCustomGov(e.target.value)}
                      placeholder="اكتب اسم المحافظة أو الدولة"
                      className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3.5 py-2.5 text-sm text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                    />
                  </label>
                )}

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#4D635B] dark:text-[#A9BCB4]">
                      الإحداثيات الجغرافية (اختياري)
                    </span>
                    <button
                      type="button"
                      onClick={handleCaptureGpsForForm}
                      disabled={capturingGps}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B3D2E]/20 dark:border-white/20 bg-white dark:bg-[#0D221B] px-2.5 py-1.5 text-[11px] font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] disabled:opacity-60"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      <span>{capturingGps ? 'جاري الالتقاط...' : 'التقاط من GPS'}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="any"
                      value={newCityLat}
                      onChange={(e) => setNewCityLat(e.target.value)}
                      placeholder="خط العرض (مثال: 31.51)"
                      dir="ltr"
                      className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3 py-2 text-xs text-right tabular-nums text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                    />
                    <input
                      type="number"
                      step="any"
                      value={newCityLng}
                      onChange={(e) => setNewCityLng(e.target.value)}
                      placeholder="خط الطول (مثال: 46.15)"
                      dir="ltr"
                      className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-3 py-2 text-xs text-right tabular-nums text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                    />
                  </div>
                  <p className="text-[11px] leading-5 text-[#5B7068] dark:text-[#9CB1A8]">
                    إذا تركت الإحداثيات فارغة، سيستخدم التطبيق تلقائياً إحداثيات مركز المحافظة المختارة.
                  </p>
                </div>

                {addCityError && (
                  <p className="text-xs font-medium text-red-700 dark:text-red-400">
                    {addCityError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] py-2.5 text-sm font-semibold text-white dark:text-[#071A14] min-h-[44px] hover:bg-[#135340] dark:hover:bg-[#DFBE6F] transition-colors"
                >
                  حفظ واختيار الموقع
                </button>
              </form>
            )}

            {/* List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[#0B3D2E]/8 dark:divide-white/8">
              {filteredCities.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <p className="text-sm text-[#5B7068] dark:text-[#9CB1A8]">
                    لم يتم العثور على مدينة أو قضاء مطابق.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (citySearch.trim()) setNewCityName(citySearch.trim());
                      setShowAddForm(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-4 py-2 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] min-h-[44px]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة «{citySearch.trim() || 'موقع جديد'}»</span>
                  </button>
                </div>
              ) : (
                filteredCities.map((city) => {
                  const selected = settings.city.id === city.id;
                  const metaParts = [city.governorate || city.country];
                  if (city.governorate && city.governorate !== city.country) {
                    metaParts.push(city.country);
                  }
                  if (city.isCustom) {
                    metaParts.push('مضاف');
                  }

                  return (
                    <div
                      key={city.id}
                      className={`flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'bg-[#0B3D2E]/8 dark:bg-[#C69B3C]/16 text-[#0B3D2E] dark:text-[#DFBE6F]'
                          : 'hover:bg-[#F6F7F4] dark:hover:bg-white/5 text-[#10241D] dark:text-[#EDF2EE]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({city});
                          handleCloseCityPicker();
                        }}
                        className="flex-1 text-right flex items-center justify-between px-5 py-3.5 min-h-[56px]"
                      >
                        <div>
                          <div className="text-sm font-bold">{city.name}</div>
                          <div className="text-xs text-[#5B7068] dark:text-[#9CB1A8]">
                            {metaParts.join(' · ')}
                          </div>
                        </div>
                        {selected && (
                          <span className="text-xs font-semibold text-[#9E7928] dark:text-[#DFBE6F] shrink-0">
                            مختارة
                          </span>
                        )}
                      </button>

                      {city.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomCity(city.id)}
                          aria-label={`حذف ${city.name}`}
                          className="min-h-[44px] min-w-[44px] ml-2 flex items-center justify-center rounded-xl text-[#8C4A4A] dark:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
