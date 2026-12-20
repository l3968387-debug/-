import React, {useMemo, useState} from 'react';
import {Bookmark, ChevronLeft, Plus, Search, X} from 'lucide-react';
import {DUA_CATEGORIES, DUAS_LIBRARY} from '../data/duas';
import type {AppSettings, DuaCategory, DuaItem} from '../types';
import {TextReaderSheet} from './TextReaderSheet';

interface DuasViewProps {
  settings: AppSettings;
  customDuas: DuaItem[];
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddCustomDua: (item: DuaItem, initialText: string) => void;
  onDeleteCustomDua: (id: string) => void;
}

export const DuasView: React.FC<DuasViewProps> = ({
  settings,
  customDuas,
  onUpdateSettings,
  onAddCustomDua,
  onDeleteCustomDua,
}) => {
  const [category, setCategory] = useState<'all' | 'saved' | DuaCategory>('all');
  const [query, setQuery] = useState('');
  const [activeDua, setActiveDua] = useState<DuaItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<DuaCategory>('general');
  const [newTiming, setNewTiming] = useState('');
  const [newSource, setNewSource] = useState('');
  const [newText, setNewText] = useState('');

  const allDuas = useMemo(() => [...DUAS_LIBRARY, ...customDuas], [customDuas]);

  const filtered = useMemo(() => {
    const q = query.trim();
    return allDuas.filter((item) => {
      if (category === 'saved' && !settings.bookmarkedDuas.includes(item.id)) return false;
      if (category !== 'all' && category !== 'saved' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.includes(q) ||
        item.timing.includes(q) ||
        item.source.includes(q) ||
        item.summary.includes(q)
      );
    });
  }, [allDuas, category, query, settings.bookmarkedDuas]);

  const toggleBookmark = (id: string) => {
    const exists = settings.bookmarkedDuas.includes(id);
    const next = exists
      ? settings.bookmarkedDuas.filter((x) => x !== id)
      : [...settings.bookmarkedDuas, id];
    onUpdateSettings({bookmarkedDuas: next});
  };

  const handleSaveUserText = (id: string, text: string) => {
    onUpdateSettings({
      customTexts: {
        ...settings.customTexts,
        [id]: text,
      },
    });
  };

  const handleCreateDua = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: DuaItem = {
      id: `custom-dua-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      timing: newTiming.trim() || 'في سائر الأوقات',
      source: newSource.trim() || 'مضاف من المستخدم',
      summary: 'دعاء مضاف محلياً من قِبل المستخدم.',
      isVerifiedVerbatim: false,
    };
    onAddCustomDua(item, newText.trim());
    setNewTitle('');
    setNewTiming('');
    setNewSource('');
    setNewText('');
    setAddOpen(false);
    setActiveDua(item);
  };

  const isCustomItem = (id: string) => customDuas.some((d) => d.id === id);

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
            مكتبة الأدعية
          </h1>
          <p className="mt-1 text-xs leading-6 text-[#546A62] dark:text-[#A4B7AF] max-w-2xl">
            أدعية الأيام والمناسبات والصحيفة السجادية. التزاماً بدقة النقل وعدم التخمين، تُركت النصوص الطويلة فارغة لتلصقها من مصدرك الموثوق وتُحفظ محلياً على جهازك.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2.5 text-xs font-semibold text-white dark:text-[#071A14] min-h-[44px] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة دعاء</span>
        </button>
      </div>

      {/* Search & Category Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-[#6B7F77] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن دعاء (مثل: كميل، الندبة، التوسل، مكارم الأخلاق)..."
            className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0D221B] pr-10 pl-4 py-3 text-sm text-[#10241D] dark:text-[#EDF2EE] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {DUA_CATEGORIES.map((tab) => (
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
          <button
            type="button"
            onClick={() => setCategory('saved')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              category === 'saved'
                ? 'bg-[#0B3D2E] text-white dark:bg-[#C69B3C] dark:text-[#071A14]'
                : 'bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 text-[#3C524A] dark:text-[#BDD0C8] hover:border-[#C69B3C]/50'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>المحفوظة</span>
          </button>
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-10 text-center text-sm text-[#5B7068] dark:text-[#9CB1A8]">
            لا توجد أدعية مطابقة لبحثك حالياً.
          </div>
        ) : (
          filtered.map((item) => {
            const hasText =
              (item.isVerifiedVerbatim && Boolean(item.verifiedText)) ||
              Boolean(settings.customTexts[item.id]?.trim());
            const isSaved = settings.bookmarkedDuas.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveDua(item)}
                className="text-right flex items-center justify-between gap-4 rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-4 sm:p-5 hover:border-[#C69B3C]/60 transition-colors min-h-[82px]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xl font-bold text-[#10241D] dark:text-[#F0F4F1] truncate">
                      {item.title}
                    </h2>
                    {isSaved && (
                      <Bookmark
                        className="h-3.5 w-3.5 text-[#C69B3C] shrink-0"
                        fill="currentColor"
                      />
                    )}
                  </div>
                  <div className="text-xs text-[#546A62] dark:text-[#9CB1A8] line-clamp-1">
                    {item.timing}
                  </div>
                  <div className="text-[11px] text-[#7A8F87] dark:text-[#849A91] flex items-center gap-1.5">
                    <span className={hasText ? 'text-[#0B3D2E] dark:text-[#DFBE6F] font-medium' : ''}>
                      {item.isVerifiedVerbatim
                        ? 'نص موثّق'
                        : hasText
                          ? 'نص محفوظ محلياً'
                          : 'بانتظار إضافة النص'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.source}</span>
                  </div>
                </div>
                <ChevronLeft className="h-4 w-4 text-[#8CA098] shrink-0" />
              </button>
            );
          })
        )}
      </div>

      {/* Reader Sheet */}
      {activeDua && (
        <TextReaderSheet
          id={activeDua.id}
          title={activeDua.title}
          timing={activeDua.timing}
          source={activeDua.source}
          summary={activeDua.summary}
          verifiedText={activeDua.verifiedText}
          isVerifiedVerbatim={activeDua.isVerifiedVerbatim}
          userText={settings.customTexts[activeDua.id]}
          fontSizeScale={settings.fontSizeScale}
          numerals={settings.numerals}
          isBookmarked={settings.bookmarkedDuas.includes(activeDua.id)}
          onToggleBookmark={() => toggleBookmark(activeDua.id)}
          onChangeFontScale={(next) => onUpdateSettings({fontSizeScale: next})}
          onSaveUserText={handleSaveUserText}
          onDeleteCustomItem={
            isCustomItem(activeDua.id)
              ? () => {
                  onDeleteCustomDua(activeDua.id);
                  setActiveDua(null);
                }
              : undefined
          }
          onClose={() => setActiveDua(null)}
        />
      )}

      {/* Add Custom Dua Sheet */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateDua}
            className="flex max-h-[90vh] w-full sm:max-w-lg flex-col rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#0B3D2E]/10 dark:border-white/10">
              <h3 className="font-display text-xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                إضافة دعاء جديد
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#4D635B] dark:text-[#A9BCB4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9] mb-1.5">
                  عنوان الدعاء
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: دعاء المشلول"
                  className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9] mb-1.5">
                    التصنيف
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as DuaCategory)}
                    className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  >
                    <option value="general">أدعية مأثورة</option>
                    <option value="weekly">أيام الأسبوع</option>
                    <option value="occasions">المناسبات</option>
                    <option value="sahifa">الصحيفة السجادية</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9] mb-1.5">
                    المصدر
                  </label>
                  <input
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="مثال: مفاتيح الجنان"
                    className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9] mb-1.5">
                  وقت القراءة المستحب
                </label>
                <input
                  value={newTiming}
                  onChange={(e) => setNewTiming(e.target.value)}
                  placeholder="مثال: ليالي القدر وعند الشدائد"
                  className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3C524A] dark:text-[#C0D1C9] mb-1.5">
                  نص الدعاء الموثّق
                </label>
                <textarea
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  rows={6}
                  placeholder="الصق نص الدعاء هنا..."
                  className="w-full rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 bg-[#F6F7F4] dark:bg-[#081712] p-4 font-display text-lg leading-loose focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                />
              </div>
            </div>

            <div className="p-4 border-t border-[#0B3D2E]/10 dark:border-white/10 flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] py-3 text-sm font-semibold text-white dark:text-[#071A14] min-h-[48px]"
              >
                حفظ الدعاء
              </button>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-5 py-3 text-sm font-medium text-[#3C524A] dark:text-[#C0D1C9] min-h-[48px]"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
