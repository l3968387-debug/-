import React, {useEffect, useState} from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Edit3,
  Minus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type {NumeralStyle} from '../types';
import {formatDigits} from '../utils/numerals';

interface TextReaderSheetProps {
  id: string;
  title: string;
  timing: string;
  source: string;
  summary: string;
  verifiedText?: string;
  isVerifiedVerbatim: boolean;
  userText?: string;
  fontSizeScale: number;
  numerals: NumeralStyle;
  isBookmarked?: boolean;
  onToggleBookmark?: () => void;
  onChangeFontScale: (next: number) => void;
  onSaveUserText: (id: string, text: string) => void;
  onDeleteCustomItem?: () => void;
  onClose: () => void;
}

export const TextReaderSheet: React.FC<TextReaderSheetProps> = ({
  id,
  title,
  timing,
  source,
  summary,
  verifiedText,
  isVerifiedVerbatim,
  userText,
  fontSizeScale,
  numerals,
  isBookmarked,
  onToggleBookmark,
  onChangeFontScale,
  onSaveUserText,
  onDeleteCustomItem,
  onClose,
}) => {
  const effectiveText = isVerifiedVerbatim && verifiedText ? verifiedText : (userText ?? '');
  const [editing, setEditing] = useState(!effectiveText);
  const [draft, setDraft] = useState(userText ?? '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(userText ?? '');
    setEditing(!(isVerifiedVerbatim && verifiedText) && !(userText ?? '').trim());
  }, [id, isVerifiedVerbatim, verifiedText, userText]);

  const handleCopy = async () => {
    if (!effectiveText) return;
    try {
      await navigator.clipboard.writeText(`${title}\n\n${effectiveText}\n\nالمصدر: ${source}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback ignored
    }
  };

  const handleSave = () => {
    onSaveUserText(id, draft.trim());
    if (draft.trim()) {
      setEditing(false);
    }
  };

  const adjustScale = (delta: number) => {
    const next = Math.max(0.85, Math.min(1.85, Number((fontSizeScale + delta).toFixed(2))));
    onChangeFontScale(next);
  };

  const fontSizePx = Math.round(22 * fontSizeScale);
  const lineHeightPx = Math.round(44 * fontSizeScale);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
    >
      <div className="flex max-h-[92vh] w-full sm:max-w-2xl flex-col rounded-t-3xl sm:rounded-2xl bg-[#FCFDFB] dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 shadow-2xl overflow-hidden">
        {/* Mobile grab indicator */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="h-1.5 w-10 rounded-full bg-[#0B3D2E]/20 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#0B3D2E]/10 dark:border-white/10 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="reader-title"
              className="font-display text-2xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE] leading-snug"
            >
              {title}
            </h2>
            <p className="mt-1 text-xs text-[#4D635B] dark:text-[#A9BCB4]">
              {source}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                aria-label={isBookmarked ? 'إزالة من المحفوظات' : 'حفظ في المفضلة'}
                className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl transition-colors ${
                  isBookmarked
                    ? 'text-[#C69B3C] bg-[#C69B3C]/12'
                    : 'text-[#4D635B] dark:text-[#A9BCB4] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Bookmark className="h-5 w-5" fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4D635B] dark:text-[#A9BCB4] hover:bg-black/5 dark:hover:bg-white/5"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Controls bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B3D2E]/8 dark:border-white/8 bg-[#F4F6F2] dark:bg-[#091A14] px-5 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#4D635B] dark:text-[#A9BCB4] ml-1">حجم الخط:</span>
            <button
              type="button"
              onClick={() => adjustScale(-0.1)}
              aria-label="تصغير الخط"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0F2A21] text-[#0B3D2E] dark:text-[#EDF2EE]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-semibold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F]">
              {formatDigits(`${Math.round(fontSizeScale * 100)}%`, numerals)}
            </span>
            <button
              type="button"
              onClick={() => adjustScale(0.1)}
              aria-label="تكبير الخط"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0F2A21] text-[#0B3D2E] dark:text-[#EDF2EE]"
            >
              <Plus className="h-4 w-4" />
            </button>
            {fontSizeScale !== 1.15 && (
              <button
                type="button"
                onClick={() => onChangeFontScale(1.15)}
                aria-label="إعادة ضبط حجم الخط"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-[#4D635B] dark:text-[#A9BCB4] hover:bg-black/5 dark:hover:bg-white/5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isVerifiedVerbatim && !editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0F2A21] px-3 py-1.5 text-xs font-medium text-[#0B3D2E] dark:text-[#EDF2EE] min-h-[38px]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>تعديل النص</span>
              </button>
            )}
            {effectiveText && (
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B3D2E]/15 dark:border-white/15 bg-white dark:bg-[#0F2A21] px-3 py-1.5 text-xs font-medium text-[#0B3D2E] dark:text-[#EDF2EE] min-h-[38px]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#0B3D2E] dark:text-[#DFBE6F]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
          <div className="text-sm leading-7 text-[#3E544C] dark:text-[#B9CBC3]">
            <span className="font-semibold text-[#0B3D2E] dark:text-[#DFBE6F]">الوقت المستحب: </span>
            {timing}
            <p className="mt-1">{summary}</p>
          </div>

          {editing && !isVerifiedVerbatim ? (
            <div className="space-y-3 rounded-2xl border border-[#C69B3C]/35 bg-[#C69B3C]/6 p-4">
              <div className="text-xs leading-6 text-[#4D3B12] dark:text-[#ECD59B]">
                حفاظاً على أمانة النقل ودقة الألفاظ والتشكيل، تُرك نص هذا الدعاء/الزيارة فارغاً لتضيفه أو تلصقه من مصدرك الموثوق (مثل مفاتيح الجنان أو الصحيفة السجادية)، وسيُحفظ محلياً على جهازك ليعمل دائماً دون إنترنت.
              </div>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={10}
                dir="rtl"
                placeholder="الصق أو اكتب النص الكامل الموثّق هنا..."
                className="w-full rounded-xl border border-[#0B3D2E]/20 dark:border-white/15 bg-white dark:bg-[#081712] p-4 font-display text-lg leading-loose text-[#10241D] dark:text-[#EDF2EE] placeholder:text-[#7B8E86] focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSave}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#071A14] min-h-[44px]"
                  >
                    <Save className="h-4 w-4" />
                    <span>حفظ النص محلياً</span>
                  </button>
                  {userText && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(userText);
                        setEditing(false);
                      }}
                      className="inline-flex items-center rounded-xl border border-[#0B3D2E]/15 dark:border-white/15 px-4 py-2.5 text-sm font-medium text-[#3E544C] dark:text-[#B9CBC3] min-h-[44px]"
                    >
                      إلغاء
                    </button>
                  )}
                </div>
                {onDeleteCustomItem && (
                  <button
                    type="button"
                    onClick={onDeleteCustomItem}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-500/10 min-h-[40px]"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>حذف الدعاء</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#091A14] border border-[#0B3D2E]/8 dark:border-white/8 p-6 sm:p-8">
              <p
                className="font-display whitespace-pre-wrap text-[#10241D] dark:text-[#F0F4F1] text-justify"
                style={{fontSize: `${fontSizePx}px`, lineHeight: `${lineHeightPx}px`}}
              >
                {effectiveText}
              </p>
              <div className="mt-6 pt-4 border-t border-[#0B3D2E]/8 dark:border-white/8 text-xs text-[#5B7068] dark:text-[#98ADA4]">
                {isVerifiedVerbatim
                  ? `نص موثّق · المصدر: ${source}`
                  : `نص مُضاف من قبلك ومحفوظ محلياً · المصدر المرجعي: ${source}`}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
