import React, {useMemo, useState} from 'react';
import {Check, Copy, Heart, Search} from 'lucide-react';
import {getDailySaying, IMAM_ALI_SAYINGS} from '../data/sayings';
import type {AppSettings} from '../types';

interface SayingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export const SayingsView: React.FC<SayingsViewProps> = ({settings, onUpdateSettings}) => {
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const daily = useMemo(() => getDailySaying(), []);

  const filtered = useMemo(() => {
    const q = query.trim();
    return IMAM_ALI_SAYINGS.filter((s) => {
      if (onlyFavorites && !settings.favoriteSayings.includes(s.id)) return false;
      if (!q) return true;
      return s.text.includes(q) || s.topic.includes(q) || s.source.includes(q);
    });
  }, [query, onlyFavorites, settings.favoriteSayings]);

  const toggleFavorite = (id: string) => {
    const exists = settings.favoriteSayings.includes(id);
    const next = exists
      ? settings.favoriteSayings.filter((x) => x !== id)
      : [...settings.favoriteSayings, id];
    onUpdateSettings({favoriteSayings: next});
  };

  const handleCopy = async (id: string, text: string, source: string) => {
    try {
      await navigator.clipboard.writeText(`«${text}»\n— الإمام علي بن أبي طالب (عليه السلام) · ${source}`);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5 animate-page-enter">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
          أقوال الإمام علي (عليه السلام)
        </h1>
        <p className="mt-1 text-xs text-[#546A62] dark:text-[#A4B7AF]">
          مختارات موثّقة من نهج البلاغة تُعرض يومياً في الصفحة الرئيسية.
        </p>
      </div>

      {/* Featured Daily Saying */}
      <section className="rounded-3xl bg-[#0B3D2E] text-white p-6 sm:p-8">
        <div className="text-xs font-semibold text-[#DFBE6F]">
          قول اليوم · {daily.topic}
        </div>
        <blockquote className="mt-3 font-display text-2xl sm:text-3xl leading-[1.85]">
          «{daily.text}»
        </blockquote>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-white/75">{daily.source}</span>
          <button
            type="button"
            onClick={() => void handleCopy(daily.id, daily.text, daily.source)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white min-h-[40px]"
          >
            {copiedId === daily.id ? <Check className="h-4 w-4 text-[#DFBE6F]" /> : <Copy className="h-4 w-4" />}
            <span>{copiedId === daily.id ? 'تم النسخ' : 'نسخ القول'}</span>
          </button>
        </div>
      </section>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#6B7F77] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في الحكم أو المواضيع (مثل: الصبر، العلم، الأخلاق)..."
            className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyFavorites(!onlyFavorites)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold min-h-[44px] border whitespace-nowrap ${
            onlyFavorites
              ? 'bg-[#0B3D2E] text-white border-[#0B3D2E] dark:bg-[#C69B3C] dark:text-[#071A14] dark:border-[#C69B3C]'
              : 'bg-white dark:bg-[#0D221B] border-[#0B3D2E]/15 dark:border-white/15 text-[#3C524A] dark:text-[#BDD0C8]'
          }`}
        >
          <Heart className="h-4 w-4" fill={onlyFavorites ? 'currentColor' : 'none'} />
          <span>المفضلة فقط</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-10 text-center text-sm text-[#5B7068] dark:text-[#9CB1A8]">
            لا توجد أقوال مطابقة لبحثك.
          </div>
        ) : (
          filtered.map((s) => {
            const fav = settings.favoriteSayings.includes(s.id);
            return (
              <article
                key={s.id}
                className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-medium text-[#9E7928] dark:text-[#DFBE6F]">
                    {s.topic}
                  </div>
                  <p className="mt-2 font-display text-xl leading-[1.85] text-[#10241D] dark:text-[#F0F4F1]">
                    «{s.text}»
                  </p>
                </div>

                <div className="pt-3 border-t border-[#0B3D2E]/8 dark:border-white/8 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-[#5B7068] dark:text-[#9CB1A8]">
                    {s.source}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(s.id)}
                      aria-label={fav ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
                      className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg transition-colors ${
                        fav ? 'text-[#C69B3C]' : 'text-[#7A8F87] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy(s.id, s.text, s.source)}
                      aria-label="نسخ القول"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#7A8F87] hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      {copiedId === s.id ? (
                        <Check className="h-4 w-4 text-[#0B3D2E] dark:text-[#DFBE6F]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
