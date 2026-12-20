import React, {useMemo, useState} from 'react';
import {ChevronLeft, CircleDot, RotateCcw} from 'lucide-react';
import {ADHKAR_CATEGORIES, ADHKAR_LIBRARY} from '../data/adhkar';
import type {AdhkarCategory, AdhkarItem, AppRoute, AppSettings} from '../types';
import {formatDigits} from '../utils/numerals';
import {TextReaderSheet} from './TextReaderSheet';

interface AdhkarViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onNavigate: (route: AppRoute) => void;
}

export const AdhkarView: React.FC<AdhkarViewProps> = ({
  settings,
  onUpdateSettings,
  onNavigate,
}) => {
  const [category, setCategory] = useState<'all' | AdhkarCategory>('all');
  const [activeItem, setActiveItem] = useState<AdhkarItem | null>(null);
  const [miniCounts, setMiniCounts] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    if (category === 'all') return ADHKAR_LIBRARY;
    return ADHKAR_LIBRARY.filter((item) => item.category === category);
  }, [category]);

  const handleMiniIncrement = (item: AdhkarItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const cur = miniCounts[item.id] ?? 0;
    const next = cur + 1;
    setMiniCounts((prev) => ({...prev, [item.id]: next}));
    if (settings.tasbihVibration && 'vibrate' in navigator) {
      navigator.vibrate(item.repetitions && next === item.repetitions ? [35, 35, 35] : 20);
    }
  };

  const handleMiniReset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMiniCounts((prev) => ({...prev, [id]: 0}));
  };

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
            الأذكار والتعقيبات والزيارات
          </h1>
          <p className="mt-1 text-xs leading-6 text-[#546A62] dark:text-[#A4B7AF] max-w-2xl">
            أذكار الصباح والمساء، تعقيبات الصلوات اليومية، وزيارات عاشوراء والجامعة الكبيرة وآل ياسين.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('tasbih')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#071A14] min-h-[44px] whitespace-nowrap"
        >
          <CircleDot className="h-4 w-4" />
          <span>تسبيح الزهراء (ع)</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {ADHKAR_CATEGORIES.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              category === tab.id
                ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                : 'bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 text-[#3C524A] dark:text-[#BDD0C8] hover:border-[#C69B3C]/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((item) => {
          const userText = settings.customTexts[item.id];
          const hasText =
            (item.isVerifiedVerbatim && Boolean(item.verifiedText)) ||
            Boolean(userText?.trim());
          const count = miniCounts[item.id] ?? 0;

          return (
            <div
              key={item.id}
              onClick={() => setActiveItem(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveItem(item);
                }
              }}
              className="cursor-pointer rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 hover:border-[#C69B3C]/60 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-bold text-[#10241D] dark:text-[#F0F4F1] leading-snug">
                    {item.title}
                  </h2>
                  <ChevronLeft className="h-4 w-4 text-[#8CA098] shrink-0 mt-1.5" />
                </div>

                {item.isVerifiedVerbatim && item.verifiedText ? (
                  <p className="font-display text-lg leading-9 text-[#0B3D2E] dark:text-[#E8EDE9]">
                    {item.verifiedText}
                  </p>
                ) : (
                  <p className="text-xs leading-6 text-[#546A62] dark:text-[#9CB1A8]">
                    {item.summary}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0B3D2E]/8 dark:border-white/8">
                <div className="text-[11px] text-[#7A8F87] dark:text-[#8CA299]">
                  <span className={hasText ? 'text-[#0B3D2E] dark:text-[#DFBE6F] font-medium' : ''}>
                    {item.isVerifiedVerbatim
                      ? 'نص موثّق'
                      : hasText
                        ? 'محفوظ محلياً'
                        : 'اضغط لإضافة النص الموثّق'}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.timing}</span>
                </div>

                {item.repetitions && (
                  <div className="flex items-center gap-1.5">
                    {count > 0 && (
                      <button
                        type="button"
                        onClick={(e) => handleMiniReset(item.id, e)}
                        aria-label="تصفير العداد"
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#5B7068] dark:text-[#9CB1A8] hover:bg-black/5 dark:hover:bg-white/5"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleMiniIncrement(item, e)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums min-h-[36px] transition-colors ${
                        count >= item.repetitions
                          ? 'bg-[#C69B3C] text-[#071A14]'
                          : 'bg-[#0B3D2E]/10 dark:bg-[#C69B3C]/18 text-[#0B3D2E] dark:text-[#DFBE6F]'
                      }`}
                    >
                      {formatDigits(`${count} / ${item.repetitions}`, settings.numerals)}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeItem && (
        <TextReaderSheet
          id={activeItem.id}
          title={activeItem.title}
          timing={activeItem.timing}
          source={activeItem.source}
          summary={activeItem.summary}
          verifiedText={activeItem.verifiedText}
          isVerifiedVerbatim={activeItem.isVerifiedVerbatim}
          userText={settings.customTexts[activeItem.id]}
          fontSizeScale={settings.fontSizeScale}
          numerals={settings.numerals}
          onChangeFontScale={(next) => onUpdateSettings({fontSizeScale: next})}
          onSaveUserText={(id, text) =>
            onUpdateSettings({
              customTexts: {
                ...settings.customTexts,
                [id]: text,
              },
            })
          }
          onClose={() => setActiveItem(null)}
        />
      )}
    </div>
  );
};
