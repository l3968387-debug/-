import React from 'react';
import {Volume2, VolumeX, X} from 'lucide-react';
import type {PrayerKey} from '../types';
import {getAdhanBannerForPrayer} from '../utils/notifications';

interface AdhanAlertModalProps {
  prayerKey: PrayerKey;
  label: string;
  cityName: string;
  timeText: string;
  voiceName: string;
  isTest?: boolean;
  onStopAndClose: () => void;
  onDismissOnly: () => void;
}

export const AdhanAlertModal: React.FC<AdhanAlertModalProps> = ({
  prayerKey,
  label,
  cityName,
  timeText,
  voiceName,
  isTest,
  onStopAndClose,
  onDismissOnly,
}) => {
  const bannerSrc = getAdhanBannerForPrayer(prayerKey);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="adhan-alert-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-[#0B3D2E] border border-[#C69B3C]/55 text-white shadow-2xl">
        {/* Prayer-Specific Hero Banner */}
        <div className="relative h-40 w-full overflow-hidden">
          <img
            src={bannerSrc}
            alt={`صورة ${label}`}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B3D2E] via-[#0B3D2E]/35 to-black/25"
          />
          <button
            type="button"
            onClick={onDismissOnly}
            aria-label="إخفاء النافذة مع استمرار الصوت"
            className="absolute top-3 left-3 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-black/35 text-white hover:bg-black/55 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          {isTest && (
            <div className="absolute top-3.5 right-3.5 text-[11px] font-semibold text-[#DFBE6F] bg-black/45 px-2.5 py-1 rounded-lg">
              معاينة إشعار الأذان
            </div>
          )}
        </div>

        <div className="px-6 pb-6 -mt-10 relative z-10 text-center space-y-4">
          {/* App Emblem */}
          <div className="flex justify-center">
            <div className="relative h-20 w-20 rounded-2xl p-1 bg-gradient-to-br from-[#DFBE6F] via-[#C69B3C] to-[#7D5E1E] shadow-xl">
              <img
                src="/pwa-192x192.png"
                alt="شعار حقيبة المؤمن"
                className="h-full w-full rounded-[12px] object-cover"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -right-1.5 h-7 w-7 rounded-full bg-[#C69B3C] text-[#071A14] flex items-center justify-center shadow"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h2
              id="adhan-alert-title"
              className="font-display text-3xl font-bold text-white leading-snug"
            >
              حان الآن وقت {label}
            </h2>
            <div className="text-sm text-white/85 tabular-nums">
              {cityName} · {timeText}
            </div>
            <div className="text-xs text-[#DFBE6F]/90">{voiceName}</div>
          </div>

          <div className="rounded-2xl bg-black/25 border border-[#C69B3C]/25 px-4 py-3 font-display text-lg leading-9 text-[#F5ECD2]">
            <div>اللهُ أَكْبَرُ · أَشْهَدُ أَنَّ مُحَمَّداً رَسُولُ اللهِ</div>
            <div className="text-[#DFBE6F]">أَشْهَدُ أَنَّ عَلِيّاً وَلِيُّ اللهِ</div>
            <div>حَيَّ عَلَى خَيْرِ الْعَمَلِ</div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onStopAndClose}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C69B3C] hover:bg-[#DFBE6F] text-[#071A14] py-3.5 text-sm font-bold min-h-[48px] transition-colors"
            >
              <VolumeX className="h-5 w-5" />
              <span>إيقاف الأذان</span>
            </button>
            <button
              type="button"
              onClick={onDismissOnly}
              className="w-full rounded-xl border border-white/20 hover:bg-white/10 text-white/90 py-2.5 text-xs font-medium min-h-[44px] transition-colors"
            >
              إخفاء الشاشة مع إبقاء الصوت
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
