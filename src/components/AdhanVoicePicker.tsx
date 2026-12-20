import React, {useRef, useState} from 'react';
import {Check, ExternalLink, Link2, Square, Trash2, Upload, Volume2} from 'lucide-react';
import type {AdhanVoiceId, AppSettings} from '../types';
import {
  ADHAN_VOICE_OPTIONS,
  deleteAdhanVoiceAudio,
  playAdhanOrChime,
  saveAdhanVoiceAudio,
  stopAdhanAudio,
} from '../utils/audio';

interface AdhanVoicePickerProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

const VOICE_SEARCH_LINKS: Partial<Record<Exclude<AdhanVoiceId, 'chime'>, {label: string; href: string}>> = {
  osama: {
    label: 'البحث عن أذان أسامة الكربلائي',
    href: 'https://www.youtube.com/results?search_query=%D8%A3%D8%B0%D8%A7%D9%86+%D8%A3%D8%B3%D8%A7%D9%85%D8%A9+%D8%A7%D9%84%D9%83%D8%B1%D8%A8%D9%84%D8%A7%D8%A6%D9%8A',
  },
  basim: {
    label: 'البحث عن أذان باسم الكربلائي',
    href: 'https://www.youtube.com/results?search_query=%D8%A3%D8%B0%D8%A7%D9%86+%D8%A8%D8%A7%D8%B3%D9%85+%D8%A7%D9%84%D9%83%D8%B1%D8%A8%D9%84%D8%A7%D8%A6%D9%8A',
  },
};

export const AdhanVoicePicker: React.FC<AdhanVoicePickerProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [playingVoice, setPlayingVoice] = useState<AdhanVoiceId | null>(null);
  const [pendingUploadVoice, setPendingUploadVoice] = useState<Exclude<
    AdhanVoiceId,
    'chime'
  > | null>(null);
  const [urlEditorVoice, setUrlEditorVoice] = useState<Exclude<
    AdhanVoiceId,
    'chime'
  > | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showMessage = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback((prev) => (prev === msg ? null : prev)), 4500);
  };

  const handleSelectVoice = (voiceId: AdhanVoiceId) => {
    onUpdateSettings({selectedAdhanVoice: voiceId});
  };

  const handleTriggerUpload = (voiceId: Exclude<AdhanVoiceId, 'chime'>) => {
    setPendingUploadVoice(voiceId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetVoice = pendingUploadVoice;
    e.target.value = '';
    if (!file || !targetVoice) return;

    try {
      await saveAdhanVoiceAudio(targetVoice, file);
      const nextVoices = {
        ...settings.adhanVoices,
        [targetVoice]: {
          fileName: file.name,
          sizeBytes: file.size,
        },
      };
      onUpdateSettings({
        selectedAdhanVoice: targetVoice,
        adhanVoices: nextVoices,
        hasCustomAdhanAudio: true,
        customAdhanFileName: file.name,
      });
      const label = ADHAN_VOICE_OPTIONS.find((v) => v.id === targetVoice)?.name ?? '';
      showMessage(`تم حفظ ملف الصوت بنجاح وتفعيله بصوت ${label}.`);
    } catch {
      showMessage('تعذّر حفظ ملف الصوت على الجهاز. جرّب ملفاً أصغر حجماً بصيغة MP3 أو M4A.');
    }
    setPendingUploadVoice(null);
  };

  const handleOpenUrlEditor = (voiceId: Exclude<AdhanVoiceId, 'chime'>) => {
    if (urlEditorVoice === voiceId) {
      setUrlEditorVoice(null);
      return;
    }
    setUrlEditorVoice(voiceId);
    setUrlDraft(settings.adhanVoices[voiceId]?.remoteUrl ?? '');
  };

  const handleSaveRemoteUrl = async (voiceId: Exclude<AdhanVoiceId, 'chime'>) => {
    const trimmed = urlDraft.trim();
    if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
      showMessage('يرجى إدخال رابط صوتي مباشر صحيح يبدأ بـ https:// أو http://');
      return;
    }
    try {
      await deleteAdhanVoiceAudio(voiceId);
    } catch {
      // ignore if none existed
    }
    const nextVoices = {
      ...settings.adhanVoices,
      [voiceId]: {
        fileName: 'رابط صوتي مباشر',
        sizeBytes: 0,
        remoteUrl: trimmed,
      },
    };
    onUpdateSettings({
      selectedAdhanVoice: voiceId,
      adhanVoices: nextVoices,
    });
    setUrlEditorVoice(null);
    setUrlDraft('');
    const label = ADHAN_VOICE_OPTIONS.find((v) => v.id === voiceId)?.name ?? '';
    showMessage(`تم حفظ الرابط الصوتي المباشر لـ«${label}».`);
  };

  const handleDeleteVoice = async (voiceId: Exclude<AdhanVoiceId, 'chime'>) => {
    try {
      await deleteAdhanVoiceAudio(voiceId);
      const nextVoices = {...settings.adhanVoices};
      delete nextVoices[voiceId];
      onUpdateSettings({
        adhanVoices: nextVoices,
        selectedAdhanVoice:
          settings.selectedAdhanVoice === voiceId ? 'chime' : settings.selectedAdhanVoice,
      });
      showMessage('تمت إزالة الصوت المحفوظ.');
    } catch {
      showMessage('تعذّر حذف الصوت.');
    }
  };

  const handleTestVoice = async (voiceId: AdhanVoiceId) => {
    if (playingVoice === voiceId) {
      stopAdhanAudio();
      setPlayingVoice(null);
      return;
    }
    setPlayingVoice(voiceId);
    const remoteUrl =
      voiceId !== 'chime' ? settings.adhanVoices[voiceId]?.remoteUrl : undefined;
    try {
      const result = await playAdhanOrChime(
        settings.adhanVolume,
        voiceId,
        () => setPlayingVoice(null),
        remoteUrl
      );
      if (result === 'missing' && voiceId !== 'chime') {
        const label = ADHAN_VOICE_OPTIONS.find((v) => v.id === voiceId)?.name ?? '';
        showMessage(
          `لم يُرفق ملف صوت «${label}» بعد. اضغط «رفع ملف» أو «إضافة رابط مباشر» لتشغيل صوته الحقيقي.`
        );
      }
    } catch {
      setPlayingVoice(null);
      showMessage('تعذّر تشغيل ملف الصوت أو الرابط. تأكد من صلاحية الملف أو الرابط المباشر.');
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      <div className="text-xs leading-6 text-[#546A62] dark:text-[#9CB1A8]">
        يمكنك إضافة التسجيل الأصلي لكل قارئ إما برفع ملف MP3 (يعمل دون إنترنت دائماً) أو بإلصاق رابط صوتي مباشر MP3.
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-xl bg-[#C69B3C]/14 dark:bg-[#C69B3C]/18 border border-[#C69B3C]/40 px-3.5 py-2.5 text-xs font-medium text-[#5A4414] dark:text-[#F0D999]"
        >
          {feedback}
        </div>
      )}

      <div className="space-y-2.5">
        {ADHAN_VOICE_OPTIONS.map((option) => {
          const isSelected = settings.selectedAdhanVoice === option.id;
          const isPlaying = playingVoice === option.id;
          const meta =
            option.id !== 'chime' ? settings.adhanVoices[option.id] : undefined;
          const hasAudio = option.id === 'chime' || Boolean(meta);
          const searchLink =
            option.id !== 'chime' ? VOICE_SEARCH_LINKS[option.id] : undefined;

          return (
            <div
              key={option.id}
              className={`rounded-2xl border p-3.5 transition-colors ${
                isSelected
                  ? 'border-[#C69B3C] bg-[#C69B3C]/10 dark:bg-[#C69B3C]/14'
                  : 'border-[#0B3D2E]/10 dark:border-white/10 bg-[#F9FAF8] dark:bg-[#091A14]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectVoice(option.id)}
                  className="text-right flex items-start gap-3 flex-1 min-w-0"
                >
                  <span
                    className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-[#0B3D2E] bg-[#0B3D2E] dark:border-[#C69B3C] dark:bg-[#C69B3C]'
                        : 'border-[#0B3D2E]/25 dark:border-white/25'
                    }`}
                  >
                    {isSelected && (
                      <Check className="h-3 w-3 text-white dark:text-[#071A14]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#10241D] dark:text-[#EDF2EE]">
                      {option.name}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-5 text-[#546A62] dark:text-[#9CB1A8] truncate">
                      {meta
                        ? meta.remoteUrl
                          ? `رابط مباشر محفوظ`
                          : `ملف محفوظ: ${meta.fileName}`
                        : option.subtitle}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => void handleTestVoice(option.id)}
                  aria-label={isPlaying ? 'إيقاف التجربة' : `تشغيل ${option.name}`}
                  className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl shrink-0 transition-colors ${
                    isPlaying
                      ? 'bg-red-700 text-white'
                      : 'bg-[#0B3D2E]/10 dark:bg-white/10 text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/18'
                  }`}
                >
                  {isPlaying ? (
                    <Square className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>

              {option.id !== 'chime' && (
                <div className="mt-3 pt-2.5 border-t border-[#0B3D2E]/8 dark:border-white/8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleTriggerUpload(option.id as Exclude<AdhanVoiceId, 'chime'>)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/15 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:border-[#C69B3C] min-h-[36px]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{hasAudio ? 'تغيير الملف' : 'رفع ملف MP3'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleOpenUrlEditor(option.id as Exclude<AdhanVoiceId, 'chime'>)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/15 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#EDF2EE] hover:border-[#C69B3C] min-h-[36px]"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>رابط مباشر</span>
                    </button>

                    {searchLink && !meta && (
                      <a
                        href={searchLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium text-[#9E7928] dark:text-[#DFBE6F] hover:underline min-h-[36px]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{searchLink.label}</span>
                      </a>
                    )}

                    {meta && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleDeleteVoice(option.id as Exclude<AdhanVoiceId, 'chime'>)
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-red-700 dark:text-red-300 hover:bg-red-500/10 min-h-[34px]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>إزالة</span>
                      </button>
                    )}
                  </div>

                  {urlEditorVoice === option.id && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="url"
                        dir="ltr"
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        placeholder="https://example.com/osama-adhan.mp3"
                        className="flex-1 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 bg-white dark:bg-[#081712] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#C69B3C]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveRemoteUrl(option.id as Exclude<AdhanVoiceId, 'chime'>)
                        }
                        className="rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-4 py-2 text-xs font-semibold text-white dark:text-[#071A14] min-h-[38px] whitespace-nowrap"
                      >
                        حفظ الرابط
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
