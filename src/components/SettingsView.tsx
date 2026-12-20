import React, {useRef, useState} from 'react';
import {
  Bell,
  Download,
  Moon,
  Sun,
  Upload,
  Monitor,
} from 'lucide-react';
import type {
  AppSettings,
  CalculationMethodId,
  CityLocation,
  DuaItem,
  NumeralStyle,
  PrayerKey,
  TasbihState,
  ThemeMode,
} from '../types';
import {CALCULATION_METHODS, PRAYER_LABELS, PRAYER_ORDER} from '../utils/prayerTimes';
import {formatDigits} from '../utils/numerals';
import {AdhanVoicePicker} from './AdhanVoicePicker';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  tasbih: TasbihState;
  customDuas: DuaItem[];
  customCities: CityLocation[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRestoreBackup: (data: {
    settings?: Partial<AppSettings>;
    tasbih?: TasbihState;
    customDuas?: DuaItem[];
    customCities?: CityLocation[];
  }) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  tasbih,
  customDuas,
  customCities,
  onUpdateSettings,
  onRestoreBackup,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 3500);
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'haqibat-almumin',
      exportedAt: new Date().toISOString(),
      settings,
      tasbih,
      customDuas,
      customCities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `haqibat-almumin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash('تم تصدير النسخة الاحتياطية لبياناتك.');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        settings?: Partial<AppSettings>;
        tasbih?: TasbihState;
        customDuas?: DuaItem[];
        customCities?: CityLocation[];
      };
      onRestoreBackup(parsed);
      flash('تم استعادة بياناتك بنجاح.');
    } catch {
      flash('ملف النسخة الاحتياطية غير صالح.');
    }
    e.target.value = '';
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      flash('المتصفح لا يدعم إشعارات النظام.');
      return;
    }
    const perm = await Notification.requestPermission();
    flash(
      perm === 'granted'
        ? 'تم تفعيل إشعارات الأذان والمناسبات.'
        : 'لم يتم منح إذن الإشعارات.'
    );
  };

  const updateOffset = (key: PrayerKey, nextVal: number) => {
    onUpdateSettings({
      prayerOffsets: {
        ...settings.prayerOffsets,
        [key]: Math.max(-15, Math.min(15, nextVal)),
      },
    });
  };

  const themes: {id: ThemeMode; label: string; icon: React.FC<{className?: string}>}[] = [
    {id: 'light', label: 'نهاري', icon: Sun},
    {id: 'dark', label: 'ليلي', icon: Moon},
    {id: 'system', label: 'النظام', icon: Monitor},
  ];

  const numeralOptions: {id: NumeralStyle; label: string; sample: string}[] = [
    {id: 'arabic-indic', label: 'أرقام هندية', sample: '٠١٢٣٤٥٦٧٨٩'},
    {id: 'western', label: 'أرقام عادية', sample: '0123456789'},
  ];

  return (
    <div className="space-y-6 animate-page-enter max-w-3xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          الإعدادات والتخصيص
        </h1>
        <p className="mt-1 text-xs text-[#546A62] dark:text-[#A4B7AF]">
          تُحفظ جميع تفضيلاتك ونصوصك المضافة محلياً على هذا الجهاز دون الحاجة إلى حساب.
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14] px-4 py-3 text-xs font-semibold"
        >
          {statusMsg}
        </div>
      )}

      {/* PWA install */}
      <PWAInstallButton />

      {/* Appearance & Numerals */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-5">
        <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          المظهر والأرقام
        </h2>

        <div className="space-y-2">
          <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">الوضع اللوني</div>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((t) => {
              const Icon = t.icon;
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateSettings({theme: t.id})}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold min-h-[44px] border transition-colors ${
                    active
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                      : 'bg-[#F6F7F4] dark:bg-[#091A14] border-transparent text-[#3C524A] dark:text-[#BDD0C8]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">شكل الأرقام</div>
          <div className="grid grid-cols-2 gap-2">
            {numeralOptions.map((opt) => {
              const active = settings.numerals === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({numerals: opt.id})}
                  className={`rounded-xl px-4 py-3 text-right border transition-colors min-h-[56px] ${
                    active
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                      : 'bg-[#F6F7F4] dark:bg-[#091A14] border-transparent text-[#3C524A] dark:text-[#BDD0C8]'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div className="mt-0.5 text-sm tabular-nums opacity-85">{opt.sample}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#546A62] dark:text-[#9CB1A8]">حجم خط الأدعية والزيارات</span>
            <span className="font-semibold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F]">
              {formatDigits(`${Math.round(settings.fontSizeScale * 100)}%`, settings.numerals)}
            </span>
          </div>
          <input
            type="range"
            min="0.85"
            max="1.85"
            step="0.05"
            value={settings.fontSizeScale}
            onChange={(e) => onUpdateSettings({fontSizeScale: Number(e.target.value)})}
            className="w-full accent-[#0B3D2E] dark:accent-[#C69B3C]"
          />
        </div>
      </section>

      {/* Prayer Calculation Method */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-5">
        <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          حساب أوقات الصلاة والتاريخ الهجري
        </h2>

        <div className="space-y-2.5">
          {(['iraq', 'tehran', 'sistani', 'custom'] as CalculationMethodId[]).map((id) => {
            const spec = CALCULATION_METHODS[id];
            const active = settings.method === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({method: id})}
                className={`w-full text-right rounded-2xl border p-4 transition-colors ${
                  active
                    ? 'border-[#C69B3C] bg-[#C69B3C]/10 dark:bg-[#C69B3C]/14'
                    : 'border-[#0B3D2E]/10 dark:border-white/10 hover:bg-[#F6F7F4] dark:hover:bg-white/5'
                }`}
              >
                <div className="text-sm font-bold text-[#10241D] dark:text-[#EDF2EE]">
                  {spec.name}
                </div>
                <div className="mt-1 text-xs text-[#546A62] dark:text-[#9CB1A8]">
                  {spec.description}
                </div>
              </button>
            );
          })}
        </div>

        {settings.method === 'custom' && (
          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-[#F6F7F4] dark:bg-[#091A14] p-4">
            {(['fajr', 'maghrib', 'isha'] as const).map((k) => (
              <label key={k} className="block space-y-1">
                <span className="text-[11px] font-semibold text-[#4D635B] dark:text-[#A9BCB4]">
                  زاوية {k === 'fajr' ? 'الفجر' : k === 'maghrib' ? 'المغرب' : 'العشاء'}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="25"
                  value={settings.customAngles[k]}
                  onChange={(e) =>
                    onUpdateSettings({
                      customAngles: {
                        ...settings.customAngles,
                        [k]: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] px-2.5 py-2 text-sm tabular-nums"
                />
              </label>
            ))}
          </div>
        )}

        {/* Hijri day offset */}
        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#0B3D2E]/8 dark:border-white/8">
          <div>
            <div className="text-sm font-semibold text-[#10241D] dark:text-[#EDF2EE]">
              تعديل التاريخ الهجري
            </div>
            <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">
              مطابقة بداية الشهر مع إعلان ثبوت الهلال
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({hijriOffset: Math.max(-2, settings.hijriOffset - 1)})}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 font-bold"
            >
              −
            </button>
            <span className="min-w-[52px] text-center text-sm font-bold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F]">
              {formatDigits(
                `${settings.hijriOffset > 0 ? '+' : ''}${settings.hijriOffset} يوم`,
                settings.numerals
              )}
            </span>
            <button
              type="button"
              onClick={() => onUpdateSettings({hijriOffset: Math.min(2, settings.hijriOffset + 1)})}
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 font-bold"
            >
              +
            </button>
          </div>
        </div>

        {/* Fine-tune per-prayer minutes */}
        <div className="space-y-2.5 pt-2 border-t border-[#0B3D2E]/8 dark:border-white/8">
          <div className="text-xs font-semibold text-[#546A62] dark:text-[#9CB1A8]">
            الضبط اليدوي للدقائق (الاحتياط)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRAYER_ORDER.map((key) => {
              const val = settings.prayerOffsets[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#F6F7F4] dark:bg-[#091A14] px-3 py-2"
                >
                  <span className="text-xs font-semibold text-[#10241D] dark:text-[#EDF2EE]">
                    {PRAYER_LABELS[key]}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateOffset(key, val - 1)}
                      className="h-7 w-7 rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="min-w-[28px] text-center text-xs font-bold tabular-nums">
                      {formatDigits(`${val > 0 ? '+' : ''}${val}`, settings.numerals)}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateOffset(key, val + 1)}
                      className="h-7 w-7 rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Audio & Notifications */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          الصوت وتنبيهات الأذان
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[#10241D] dark:text-[#EDF2EE]">
            تشغيل صوت عند دخول وقت الصلاة
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({playAdhanAudio: !settings.playAdhanAudio})}
            className={`rounded-xl px-4 py-2 text-xs font-semibold min-h-[40px] ${
              settings.playAdhanAudio
                ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                : 'bg-[#F4F6F2] dark:bg-[#091A14] text-[#546A62] dark:text-[#9CB1A8]'
            }`}
          >
            {settings.playAdhanAudio ? 'مفعّل' : 'موقوف'}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#546A62] dark:text-[#9CB1A8]">
            <span>مستوى صوت الأذان</span>
            <span className="tabular-nums">
              {formatDigits(`${Math.round(settings.adhanVolume * 100)}%`, settings.numerals)}
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={settings.adhanVolume}
            onChange={(e) => onUpdateSettings({adhanVolume: Number(e.target.value)})}
            className="w-full accent-[#0B3D2E] dark:accent-[#C69B3C]"
          />
        </div>

        <div className="pt-2 border-t border-[#0B3D2E]/8 dark:border-white/8">
          <button
            type="button"
            onClick={() => void handleRequestNotifications()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#EDF2EE] min-h-[44px]"
          >
            <Bell className="h-4 w-4" />
            <span>تفعيل إذن الإشعارات</span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#0B3D2E]/8 dark:border-white/8">
          <div className="text-xs font-bold text-[#0B3D2E] dark:text-[#EDF2EE] mb-3">
            اختيار صوت المؤذن
          </div>
          <AdhanVoicePicker
            settings={settings}
            onUpdateSettings={onUpdateSettings}
          />
        </div>
      </section>

      {/* Local Backup & Restore */}
      <section className="rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          النسخ الاحتياطي المحلي
        </h2>
        <p className="text-xs leading-6 text-[#546A62] dark:text-[#A4B7AF]">
          احتفظ بنسخة من جميع إعداداتك ونصوص الأدعية والزيارات التي أضفتها وسجل تسبيح الزهراء.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#071A14] min-h-[44px]"
          >
            <Download className="h-4 w-4" />
            <span>تصدير بياناتي (JSON)</span>
          </button>
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#EDF2EE] min-h-[44px]"
          >
            <Upload className="h-4 w-4" />
            <span>استعادة نسخة محفوظة</span>
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImportBackup(e)}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
};
