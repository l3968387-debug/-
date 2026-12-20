import React, {useMemo, useState} from 'react';
import {Edit3, Infinity as InfinityIcon, RotateCcw, Undo2, Vibrate, Volume2, VolumeX} from 'lucide-react';
import type {AppSettings, TasbihMode, TasbihStage, TasbihState} from '../types';
import {formatDigits, getTodayKey, padTwo} from '../utils/numerals';
import {playTasbihClick} from '../utils/audio';

const TASBIH_STAGES: TasbihStage[] = [
  {id: 'takbir', phrase: 'اللهُ أَكْبَرُ', transliterationHint: 'أربعاً وثلاثين مرة', target: 34},
  {id: 'tahmid', phrase: 'الْحَمْدُ للهِ', transliterationHint: 'ثلاثاً وثلاثين مرة', target: 33},
  {id: 'tasbih', phrase: 'سُبْحَانَ اللهِ', transliterationHint: 'ثلاثاً وثلاثين مرة', target: 33},
];

const OPEN_PRESET_PHRASES = [
  'سُبْحَانَ اللهِ',
  'الْحَمْدُ للهِ',
  'لَا إِلَهَ إِلَّا اللهُ',
  'اللهُ أَكْبَرُ',
  'أَسْتَغْفِرُ اللهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
  'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
  'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ',
];

const OPEN_TARGET_PRESETS: (number | null)[] = [null, 33, 100, 1000];

interface TasbihViewProps {
  settings: AppSettings;
  tasbih: TasbihState;
  onChangeTasbih: (next: TasbihState) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export const TasbihView: React.FC<TasbihViewProps> = ({
  settings,
  tasbih,
  onChangeTasbih,
  onUpdateSettings,
}) => {
  const [notice, setNotice] = useState<string | null>(null);
  const [pulse, setPulse] = useState(false);
  const [editingCustomPhrase, setEditingCustomPhrase] = useState(false);
  const [customPhraseDraft, setCustomPhraseDraft] = useState(tasbih.openPhrase);
  const [customTargetDraft, setCustomTargetDraft] = useState('');

  const isZahra = tasbih.mode === 'zahra';
  const stage = TASBIH_STAGES[tasbih.stageIndex] ?? TASBIH_STAGES[0];
  const progressRatio = isZahra
    ? stage.target > 0
      ? Math.min(1, tasbih.count / stage.target)
      : 0
    : tasbih.openTarget
      ? Math.min(1, tasbih.openCount / tasbih.openTarget)
      : 1;

  const totalCurrentCycle =
    TASBIH_STAGES.slice(0, tasbih.stageIndex).reduce((sum, s) => sum + s.target, 0) +
    tasbih.count;

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const triggerVibrate = (pattern: number | number[]) => {
    if (settings.tasbihVibration && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  };

  const handleSetMode = (mode: TasbihMode) => {
    onChangeTasbih({...tasbih, mode});
    setNotice(null);
  };

  const handleTapZahra = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 140);

    const today = getTodayKey();
    const nextCount = tasbih.count + 1;

    if (nextCount >= stage.target) {
      if (tasbih.stageIndex < TASBIH_STAGES.length - 1) {
        const nextStage = TASBIH_STAGES[tasbih.stageIndex + 1];
        triggerVibrate([30, 50, 30]);
        if (settings.tasbihSound) playTasbihClick(true);
        showNotice(`أتممت «${stage.phrase}» — الانتقال تلقائياً إلى «${nextStage.phrase}»`);
        onChangeTasbih({
          ...tasbih,
          stageIndex: tasbih.stageIndex + 1,
          count: 0,
          todayKey: today,
        });
      } else {
        const prevToday = tasbih.history[today] ?? 0;
        const updatedToday = prevToday + 1;
        triggerVibrate([45, 60, 45, 60, 90]);
        if (settings.tasbihSound) playTasbihClick(true);
        showNotice('تقبّل الله! أتممت تسبيح السيدة الزهراء (عليها السلام) كاملاً (١٠٠ مرة).');
        onChangeTasbih({
          ...tasbih,
          stageIndex: 0,
          count: 0,
          todayKey: today,
          todayCompletions: updatedToday,
          totalCompletions: tasbih.totalCompletions + 1,
          history: {
            ...tasbih.history,
            [today]: updatedToday,
          },
        });
      }
    } else {
      triggerVibrate(22);
      if (settings.tasbihSound) playTasbihClick(false);
      onChangeTasbih({
        ...tasbih,
        count: nextCount,
        todayKey: today,
      });
    }
  };

  const handleTapOpen = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 140);

    const today = getTodayKey();
    const nextCount = tasbih.openCount + 1;
    const prevToday = tasbih.openHistory[today] ?? 0;
    const updatedToday = prevToday + 1;

    const hitTarget = tasbih.openTarget !== null && nextCount === tasbih.openTarget;
    if (hitTarget) {
      triggerVibrate([45, 60, 45, 60, 90]);
      if (settings.tasbihSound) playTasbihClick(true);
      showNotice(
        `أتممت الهدف (${formatDigits(tasbih.openTarget ?? 0, settings.numerals)} مرة) من «${tasbih.openPhrase}». يمكنك المتابعة أو التصفير.`
      );
    } else {
      triggerVibrate(22);
      if (settings.tasbihSound) playTasbihClick(false);
    }

    onChangeTasbih({
      ...tasbih,
      todayKey: today,
      openCount: nextCount,
      openTodayTotal: updatedToday,
      openGrandTotal: tasbih.openGrandTotal + 1,
      openHistory: {
        ...tasbih.openHistory,
        [today]: updatedToday,
      },
    });
  };

  const handleUndo = () => {
    if (isZahra) {
      if (tasbih.count > 0) {
        onChangeTasbih({...tasbih, count: tasbih.count - 1});
      } else if (tasbih.stageIndex > 0) {
        const prevIdx = tasbih.stageIndex - 1;
        onChangeTasbih({
          ...tasbih,
          stageIndex: prevIdx,
          count: TASBIH_STAGES[prevIdx].target - 1,
        });
      }
      return;
    }

    if (tasbih.openCount > 0) {
      const today = getTodayKey();
      const prevToday = tasbih.openHistory[today] ?? 0;
      const nextToday = Math.max(0, prevToday - 1);
      onChangeTasbih({
        ...tasbih,
        openCount: tasbih.openCount - 1,
        openTodayTotal: nextToday,
        openGrandTotal: Math.max(0, tasbih.openGrandTotal - 1),
        openHistory: {
          ...tasbih.openHistory,
          [today]: nextToday,
        },
      });
    }
  };

  const handleReset = () => {
    if (isZahra) {
      onChangeTasbih({...tasbih, stageIndex: 0, count: 0});
      showNotice('تم تصفير الدورة الحالية.');
    } else {
      onChangeTasbih({...tasbih, openCount: 0});
      showNotice('تم تصفير عدّاد التسبيح المفتوح.');
    }
  };

  const handleSaveCustomPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customPhraseDraft.trim();
    if (!cleaned) return;
    onChangeTasbih({...tasbih, openPhrase: cleaned});
    setEditingCustomPhrase(false);
  };

  const handleApplyCustomTarget = () => {
    const num = Number(customTargetDraft);
    if (!Number.isFinite(num) || num <= 0) return;
    onChangeTasbih({...tasbih, openTarget: Math.round(num)});
    setCustomTargetDraft('');
  };

  // Last 7 days bar data based on active mode
  const last7Days = useMemo(() => {
    const days: {key: string; label: string; count: number}[] = [];
    const sourceMap = isZahra ? tasbih.history : tasbih.openHistory;
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${padTwo(d.getMonth() + 1)}-${padTwo(d.getDate())}`;
      const label =
        i === 0
          ? 'اليوم'
          : formatDigits(`${d.getDate()}/${d.getMonth() + 1}`, settings.numerals);
      days.push({key, label, count: sourceMap[key] ?? 0});
    }
    return days;
  }, [isZahra, tasbih.history, tasbih.openHistory, settings.numerals]);

  const maxDayCount = Math.max(1, ...last7Days.map((d) => d.count));

  // SVG Ring math
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const canUndo = isZahra
    ? !(tasbih.stageIndex === 0 && tasbih.count === 0)
    : tasbih.openCount > 0;

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Header & toggles */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
            {isZahra ? 'تسبيح الزهراء (عليها السلام)' : 'التسبيح المفتوح'}
          </h1>
          <p className="mt-1 text-xs text-[#546A62] dark:text-[#A4B7AF]">
            {isZahra
              ? `الله أكبر (${formatDigits(34, settings.numerals)}) · الحمد لله (${formatDigits(33, settings.numerals)}) · سبحان الله (${formatDigits(33, settings.numerals)})`
              : 'مسبحة حرّة لأي ذكر أو استغفار أو صلاة على محمد وآل محمد مع حفظ تلقائي'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateSettings({tasbihVibration: !settings.tasbihVibration})}
            aria-label={settings.tasbihVibration ? 'إيقاف الاهتزاز' : 'تفعيل الاهتزاز'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold min-h-[44px] border transition-colors ${
              settings.tasbihVibration
                ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                : 'bg-white dark:bg-[#0D221B] border-[#0B3D2E]/15 dark:border-white/15 text-[#4D635B] dark:text-[#A9BCB4]'
            }`}
          >
            <Vibrate className="h-4 w-4" />
            <span>اهتزاز</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({tasbihSound: !settings.tasbihSound})}
            aria-label={settings.tasbihSound ? 'إيقاف الصوت' : 'تفعيل الصوت'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold min-h-[44px] border transition-colors ${
              settings.tasbihSound
                ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                : 'bg-white dark:bg-[#0D221B] border-[#0B3D2E]/15 dark:border-white/15 text-[#4D635B] dark:text-[#A9BCB4]'
            }`}
          >
            {settings.tasbihSound ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span>صوت</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-1 gap-1">
        <button
          type="button"
          onClick={() => handleSetMode('zahra')}
          className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold min-h-[44px] transition-colors whitespace-nowrap ${
            isZahra
              ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
              : 'text-[#4D635B] dark:text-[#A9BCB4] hover:text-[#0B3D2E] dark:hover:text-[#DFBE6F]'
          }`}
        >
          تسبيح الزهراء (ع)
        </button>
        <button
          type="button"
          onClick={() => handleSetMode('open')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold min-h-[44px] transition-colors whitespace-nowrap ${
            !isZahra
              ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
              : 'text-[#4D635B] dark:text-[#A9BCB4] hover:text-[#0B3D2E] dark:hover:text-[#DFBE6F]'
          }`}
        >
          <InfinityIcon className="h-4 w-4" />
          <span>تسبيح مفتوح</span>
        </button>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Counter Card */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-6 sm:p-8 flex flex-col items-center">
          {isZahra ? (
            /* Stage selector indicator */
            <div className="grid grid-cols-3 gap-2 w-full max-w-md mb-6">
              {TASBIH_STAGES.map((s, idx) => {
                const active = idx === tasbih.stageIndex;
                const done = idx < tasbih.stageIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onChangeTasbih({...tasbih, stageIndex: idx, count: 0})}
                    className={`rounded-xl px-2 py-2.5 text-center transition-colors border ${
                      active
                        ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                        : done
                          ? 'bg-[#C69B3C]/15 text-[#6D5216] dark:text-[#DFBE6F] border-[#C69B3C]/40'
                          : 'bg-[#F6F7F4] dark:bg-[#091A14] text-[#4D635B] dark:text-[#9CB1A8] border-transparent'
                    }`}
                  >
                    <div className="font-display text-sm sm:text-base font-bold">{s.phrase}</div>
                    <div className="text-[11px] tabular-nums opacity-85">
                      {formatDigits(s.target, settings.numerals)}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Open Tasbih Dhikr Picker */
            <div className="w-full max-w-lg mb-5 space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {OPEN_PRESET_PHRASES.map((phrase) => {
                  const selected = tasbih.openPhrase === phrase;
                  return (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => {
                        onChangeTasbih({...tasbih, openPhrase: phrase});
                        setEditingCustomPhrase(false);
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold min-h-[36px] border transition-colors ${
                        selected
                          ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                          : 'bg-[#F6F7F4] dark:bg-[#091A14] border-transparent text-[#3C524A] dark:text-[#BDD0C8] hover:border-[#C69B3C]/50'
                      }`}
                    >
                      {phrase}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setCustomPhraseDraft(tasbih.openPhrase);
                    setEditingCustomPhrase(!editingCustomPhrase);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold min-h-[36px] border border-dashed border-[#C69B3C]/70 text-[#9E7928] dark:text-[#DFBE6F]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>ذكر مخصص</span>
                </button>
              </div>

              {editingCustomPhrase && (
                <form onSubmit={handleSaveCustomPhrase} className="flex gap-2">
                  <input
                    value={customPhraseDraft}
                    onChange={(e) => setCustomPhraseDraft(e.target.value)}
                    placeholder="اكتب الذكر الذي تريد عده..."
                    className="flex-1 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 bg-[#F6F7F4] dark:bg-[#081712] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2 text-xs font-semibold text-white dark:text-[#071A14] min-h-[40px]"
                  >
                    حفظ
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Notification banner */}
          <div className="min-h-[36px] flex items-center justify-center mb-3 text-center">
            {notice && (
              <div
                role="status"
                className="rounded-xl bg-[#C69B3C]/16 dark:bg-[#C69B3C]/22 border border-[#C69B3C]/40 px-4 py-1.5 text-xs font-semibold text-[#5E4713] dark:text-[#F0D999]"
              >
                {notice}
              </div>
            )}
          </div>

          {/* Big Tactile Counter Ring Button */}
          <button
            type="button"
            onClick={isZahra ? handleTapZahra : handleTapOpen}
            aria-label={isZahra ? `اضغط لعد ${stage.phrase}` : `اضغط لعد ${tasbih.openPhrase}`}
            className={`relative h-[268px] w-[268px] rounded-full flex items-center justify-center select-none touch-manipulation focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C69B3C] transition-transform duration-150 ${
              pulse ? 'scale-[0.96]' : 'scale-100 hover:scale-[1.01]'
            }`}
          >
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 268 268">
              <circle
                cx="134"
                cy="134"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-[#0B3D2E]/10 dark:text-white/10"
              />
              <circle
                cx="134"
                cy="134"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className={`transition-[stroke-dashoffset] duration-150 ${
                  !isZahra && tasbih.openTarget === null
                    ? 'text-[#C69B3C]/55'
                    : 'text-[#C69B3C]'
                }`}
              />
            </svg>

            <div className="h-[214px] w-[214px] rounded-full bg-[#0B3D2E] dark:bg-[#10382B] border border-[#DFBE6F]/30 shadow-inner flex flex-col items-center justify-center text-white px-5 text-center">
              <span
                className={`font-display font-bold leading-snug line-clamp-2 ${
                  (isZahra ? stage.phrase : tasbih.openPhrase).length > 24
                    ? 'text-lg sm:text-xl'
                    : 'text-2xl sm:text-3xl'
                }`}
              >
                {isZahra ? stage.phrase : tasbih.openPhrase}
              </span>
              <span className="mt-2 text-5xl font-bold tabular-nums tracking-tight text-[#DFBE6F]">
                {formatDigits(isZahra ? tasbih.count : tasbih.openCount, settings.numerals)}
              </span>
              <span className="mt-1.5 text-xs text-white/75 tabular-nums">
                {isZahra
                  ? `من ${formatDigits(stage.target, settings.numerals)} · إجمالي الدورة ${formatDigits(`${totalCurrentCycle}/100`, settings.numerals)}`
                  : tasbih.openTarget !== null
                    ? `الهدف: ${formatDigits(tasbih.openTarget, settings.numerals)}`
                    : 'مفتوح بلا حد'}
              </span>
            </div>
          </button>

          {/* Actions */}
          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-[#3C524A] dark:text-[#C4D5CE] hover:bg-black/5 dark:hover:bg-white/5 min-h-[44px] disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" />
              <span>تراجع</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-[#3C524A] dark:text-[#C4D5CE] hover:bg-black/5 dark:hover:bg-white/5 min-h-[44px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{isZahra ? 'تصفير الدورة' : 'تصفير العداد'}</span>
            </button>
          </div>
        </section>

        {/* Right Side: Stats & Target (Open mode) + 7-Day History */}
        <section className="lg:col-span-5 space-y-4">
          {!isZahra && (
            <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 space-y-3">
              <div className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                تحديد الهدف (اختياري)
              </div>
              <div className="flex flex-wrap gap-2">
                {OPEN_TARGET_PRESETS.map((target) => {
                  const active = tasbih.openTarget === target;
                  return (
                    <button
                      key={String(target)}
                      type="button"
                      onClick={() => onChangeTasbih({...tasbih, openTarget: target})}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold min-h-[40px] border transition-colors tabular-nums ${
                        active
                          ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
                          : 'bg-[#F6F7F4] dark:bg-[#091A14] border-transparent text-[#3C524A] dark:text-[#BDD0C8]'
                      }`}
                    >
                      {target === null ? 'بلا حد' : formatDigits(target, settings.numerals)}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="number"
                  min="1"
                  max="100000"
                  value={customTargetDraft}
                  onChange={(e) => setCustomTargetDraft(e.target.value)}
                  placeholder="عدد مخصص..."
                  className="flex-1 rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-3 py-2 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomTarget}
                  className="rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-3.5 py-2 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] min-h-[38px]"
                >
                  تطبيق
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5">
              <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">
                {isZahra ? 'إنجاز اليوم' : 'تسبيحات اليوم'}
              </div>
              <div className="mt-2 text-4xl font-bold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F]">
                {formatDigits(
                  isZahra ? tasbih.todayCompletions : tasbih.openTodayTotal,
                  settings.numerals
                )}
              </div>
              <div className="mt-1 text-xs text-[#7A8F87] dark:text-[#8CA299]">
                {isZahra ? 'مرة كاملة' : 'تسبيحة'}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5">
              <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">المجموع الكلي</div>
              <div className="mt-2 text-4xl font-bold tabular-nums text-[#0B3D2E] dark:text-[#EDF2EE]">
                {formatDigits(
                  isZahra ? tasbih.totalCompletions : tasbih.openGrandTotal,
                  settings.numerals
                )}
              </div>
              <div className="mt-1 text-xs text-[#7A8F87] dark:text-[#8CA299]">
                {isZahra ? 'مرة مسجّلة' : 'تسبيحة مسجّلة'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5">
            <h2 className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE] mb-4">
              {isZahra
                ? `سجل تسبيح الزهراء (آخر ${formatDigits(7, settings.numerals)} أيام)`
                : `سجل التسبيح المفتوح (آخر ${formatDigits(7, settings.numerals)} أيام)`}
            </h2>
            <div className="grid grid-cols-7 gap-2 items-end h-36">
              {last7Days.map((day) => {
                const heightPct =
                  day.count > 0 ? Math.max(12, Math.round((day.count / maxDayCount) * 100)) : 4;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] tabular-nums font-semibold text-[#546A62] dark:text-[#A4B7AF]">
                      {day.count > 0 ? formatDigits(day.count, settings.numerals) : ''}
                    </span>
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        day.count > 0
                          ? 'bg-[#0B3D2E] dark:bg-[#C69B3C]'
                          : 'bg-[#0B3D2E]/10 dark:bg-white/10'
                      }`}
                      style={{height: `${heightPct}%`}}
                    />
                    <span className="text-[10px] text-[#5B7068] dark:text-[#9CB1A8] whitespace-nowrap">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
