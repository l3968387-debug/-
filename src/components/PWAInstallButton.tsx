import React, {useState} from 'react';
import {Download, Share, WifiOff, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 rounded-lg bg-[#C69B3C] px-3 py-2 text-xs font-semibold text-[#071A14] hover:bg-[#DFBE6F] transition-colors whitespace-nowrap shrink-0 min-h-[40px]'
            : 'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] px-5 py-3 text-sm font-semibold text-white dark:text-[#071A14] hover:bg-[#135340] dark:hover:bg-[#DFBE6F] transition-colors min-h-[48px]'
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>تثبيت التطبيق على الجهاز</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'inline-flex items-center gap-1.5 rounded-lg border border-[#C69B3C]/60 px-3 py-2 text-xs font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#C69B3C]/10 transition-colors whitespace-nowrap shrink-0 min-h-[40px]'
              : 'inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0B3D2E]/25 dark:border-[#C69B3C]/40 px-5 py-3 text-sm font-semibold text-[#0B3D2E] dark:text-[#DFBE6F] hover:bg-[#0B3D2E]/5 dark:hover:bg-[#C69B3C]/10 transition-colors min-h-[48px]'
          }
        >
          <Share className="h-4 w-4 shrink-0" />
          <span>إضافة التطبيق للشاشة الرئيسية (آيفون)</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display text-xl font-bold text-[#0B3D2E] dark:text-[#DFBE6F]">
                  تثبيت حقيبة المؤمن على آيفون
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#4B5F57] dark:text-[#B5C6BE] hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="space-y-3 text-sm leading-7 text-[#2A3D35] dark:text-[#DCE6E0] list-decimal pr-5">
                <li>
                  اضغط على زر <strong>مشاركة (Share)</strong> أسفل متصفح سفاري.
                </li>
                <li>
                  اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                </li>
                <li>
                  اضغط على <strong>إضافة</strong> ليظهر التطبيق ويعمل دون إنترنت.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-[#0B3D2E] dark:bg-[#C69B3C] py-3 text-sm font-semibold text-white dark:text-[#071A14] min-h-[44px]"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#0B3D2E] border border-[#C69B3C]/60 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#DFBE6F] shrink-0" />
      <span>أنت دون إنترنت — جميع الميزات المحلية تعمل بشكل طبيعي</span>
    </div>
  );
};
