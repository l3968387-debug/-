import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Compass, Crosshair, MapPin} from 'lucide-react';
import type {AppSettings, CityLocation} from '../types';
import {calculateQibla} from '../utils/prayerTimes';
import {formatDigits} from '../utils/numerals';

interface QiblaViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

interface OrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
    return window.screen.orientation.angle;
  }
  const winOrient = (window as unknown as {orientation?: number}).orientation;
  return typeof winOrient === 'number' ? winOrient : 0;
}

function shortestDelta(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export const QiblaView: React.FC<QiblaViewProps> = ({settings, onUpdateSettings}) => {
  const [heading, setHeading] = useState<number | null>(null);
  const [unwrappedHeading, setUnwrappedHeading] = useState<number>(0);
  const [compassActive, setCompassActive] = useState(false);
  const [hasAbsoluteSensor, setHasAbsoluteSensor] = useState(false);
  const [sensorMessage, setSensorMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const hasAbsoluteRef = useRef(false);
  const smoothedUnwrappedRef = useRef<number | null>(null);
  const receivedAnyEventRef = useRef(false);
  const wasAlignedRef = useRef(false);

  const qibla = useMemo(
    () => calculateQibla(settings.city.latitude, settings.city.longitude),
    [settings.city.latitude, settings.city.longitude]
  );

  useEffect(() => {
    if (!compassActive) {
      hasAbsoluteRef.current = false;
      smoothedUnwrappedRef.current = null;
      receivedAnyEventRef.current = false;
      wasAlignedRef.current = false;
      setHasAbsoluteSensor(false);
      return;
    }

    const applyHeading = (rawHeading: number, isAbsolute: boolean) => {
      if (!Number.isFinite(rawHeading)) return;
      if (isAbsolute) {
        if (!hasAbsoluteRef.current) {
          hasAbsoluteRef.current = true;
          setHasAbsoluteSensor(true);
        }
      } else if (hasAbsoluteRef.current) {
        // Ignore relative deviceorientation events once true absolute north is active
        return;
      }

      receivedAnyEventRef.current = true;
      const normalized = normalizeDeg(rawHeading);

      if (smoothedUnwrappedRef.current === null) {
        smoothedUnwrappedRef.current = normalized;
      } else {
        const currentMod = normalizeDeg(smoothedUnwrappedRef.current);
        const delta = shortestDelta(currentMod, normalized);
        // Low-pass filter using shortest angular path so crossing 360°/0° never spins backward
        smoothedUnwrappedRef.current += delta * 0.25;
      }

      const displayHeading = normalizeDeg(smoothedUnwrappedRef.current);
      setUnwrappedHeading(smoothedUnwrappedRef.current);
      setHeading(displayHeading);
    };

    const handleAbsolute = (e: Event) => {
      const ev = e as OrientationEventWithWebkit;
      if (typeof ev.webkitCompassHeading === 'number') {
        applyHeading(ev.webkitCompassHeading, true);
      } else if (typeof ev.alpha === 'number') {
        const screenAngle = getScreenOrientationAngle();
        applyHeading(360 - ev.alpha + screenAngle, true);
      }
    };

    const handleRelative = (e: Event) => {
      const ev = e as OrientationEventWithWebkit;
      if (typeof ev.webkitCompassHeading === 'number') {
        applyHeading(ev.webkitCompassHeading, true);
      } else if (typeof ev.alpha === 'number') {
        const isAbs = ev.absolute === true;
        const screenAngle = getScreenOrientationAngle();
        applyHeading(360 - ev.alpha + screenAngle, isAbs);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
    window.addEventListener('deviceorientation', handleRelative, true);

    const noSensorTimer = window.setTimeout(() => {
      if (!receivedAnyEventRef.current) {
        setSensorMessage(
          'لم تصل قراءة من حساس البوصلة في هذا الجهاز. تأكد من فتح التطبيق على الهاتف بصلاحية الحساسات، أو اعتمد على زاوية القبلة الموضّحة يساراً.'
        );
      }
    }, 2200);

    return () => {
      window.clearTimeout(noSensorTimer);
      window.removeEventListener('deviceorientationabsolute', handleAbsolute, true);
      window.removeEventListener('deviceorientation', handleRelative, true);
    };
  }, [compassActive]);

  // Subtle signed turn angle: positive = turn right (clockwise), negative = turn left
  const signedDiff = heading !== null ? shortestDelta(heading, qibla.bearing) : null;
  const absDiff = signedDiff !== null ? Math.abs(signedDiff) : null;
  const isAligned = absDiff !== null && absDiff <= 5;

  // Gentle single vibration pulse right when locking onto Qibla
  useEffect(() => {
    if (isAligned && !wasAlignedRef.current) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate([40, 60, 40]);
        } catch {
          // ignore
        }
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned]);

  const handleToggleCompass = async () => {
    if (compassActive) {
      setCompassActive(false);
      setHeading(null);
      setUnwrappedHeading(0);
      setSensorMessage(null);
      return;
    }

    setSensorMessage(null);
    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (!window.DeviceOrientationEvent) {
      setSensorMessage(
        'هذا الجهاز لا يدعم حساس البوصلة. يمكنك استخدام زاوية القبلة الموضّحة أدناه مع بوصلة الهاتف.'
      );
      return;
    }

    if (typeof DOE.requestPermission === 'function') {
      try {
        const state = await DOE.requestPermission();
        if (state === 'granted') {
          setCompassActive(true);
          setSensorMessage('حرّك الهاتف على شكل رقم 8 لمعايرة البوصلة وضعه بشكل أفقي مستوٍ.');
        } else {
          setSensorMessage('تم رفض إذن حساس البوصلة من المتصفح.');
        }
      } catch {
        setSensorMessage('تعذّر تشغيل حساس البوصلة على هذا المتصفح.');
      }
    } else {
      setCompassActive(true);
      setSensorMessage('تم تفعيل البوصلة. ضع الهاتف بشكل أفقي وحرّكه على شكل رقم 8 للمعايرة.');
    }
  };

  const handleAutoLocate = () => {
    if (!navigator.geolocation) {
      setSensorMessage('المتصفح لا يدعم تحديد الموقع تلقائياً.');
      return;
    }
    setLocating(true);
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
        setSensorMessage('تم تحديث الإحداثيات وحساب اتجاه القبلة الدقيق.');
      },
      () => {
        setLocating(false);
        setSensorMessage('تعذّر الحصول على الموقع. تأكد من منح الإذن.');
      },
      {enableHighAccuracy: true, timeout: 10000}
    );
  };

  const dialRotation = heading !== null ? -unwrappedHeading : 0;

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
            اتجاه القبلة
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#546A62] dark:text-[#A4B7AF]">
            <MapPin className="h-3.5 w-3.5 text-[#9E7928] dark:text-[#DFBE6F]" />
            <span>{settings.city.name}</span>
            {settings.city.governorate && settings.city.governorate !== settings.city.name && (
              <>
                <span aria-hidden="true">·</span>
                <span>{settings.city.governorate}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{settings.city.country}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAutoLocate}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl border border-[#0B3D2E]/20 dark:border-white/20 px-4 py-2.5 text-xs font-semibold text-[#0B3D2E] dark:text-[#EDF2EE] min-h-[44px]"
        >
          <Crosshair className="h-4 w-4" />
          <span>{locating ? 'جاري التحديد...' : 'تحديث موقعي'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Compass Rose */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-6 sm:p-10 flex flex-col items-center">
          <div className="relative h-[300px] w-[300px] sm:h-[330px] sm:w-[330px]">
            {/* Fixed Top Indicator Triangle (device forward direction) */}
            <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <div
                className={`w-0 h-0 border-l-[10px] border-r-[10px] border-t-[16px] border-l-transparent border-r-transparent transition-colors ${
                  isAligned ? 'border-t-[#C69B3C]' : 'border-t-[#0B3D2E] dark:border-t-[#EDF2EE]'
                }`}
              />
            </div>

            {/* Rotating Dial (north-up when compass is inactive, heading-relative when live) */}
            <div
              className="h-full w-full will-change-transform"
              style={{transform: `rotate(${dialRotation}deg)`}}
            >
              <svg viewBox="0 0 320 320" className="h-full w-full">
                {/* Alignment glow ring */}
                {isAligned && (
                  <circle
                    cx="160"
                    cy="160"
                    r="152"
                    fill="none"
                    stroke="#C69B3C"
                    strokeWidth="3"
                    opacity="0.45"
                  />
                )}

                {/* Outer Ring */}
                <circle
                  cx="160"
                  cy="160"
                  r="146"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className={isAligned ? 'text-[#C69B3C]' : 'text-[#0B3D2E]/22 dark:text-white/22'}
                />
                <circle
                  cx="160"
                  cy="160"
                  r="128"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                  className="text-[#0B3D2E]/15 dark:text-white/15"
                />

                {/* Degree ticks (every 5° minor, 30° medium, 90° major) */}
                {Array.from({length: 72}).map((_, i) => {
                  const angle = i * 5;
                  const major = angle % 90 === 0;
                  const medium = angle % 30 === 0 && !major;
                  return (
                    <line
                      key={angle}
                      x1="160"
                      y1={major ? '16' : medium ? '20' : '24'}
                      x2="160"
                      y2="30"
                      stroke="currentColor"
                      strokeWidth={major ? '2.8' : medium ? '1.8' : '0.9'}
                      transform={`rotate(${angle} 160 160)`}
                      className={
                        major
                          ? angle === 0
                            ? 'text-[#B9382C] dark:text-[#E56A5D]'
                            : 'text-[#0B3D2E] dark:text-[#DFBE6F]'
                          : 'text-[#0B3D2E]/25 dark:text-white/25'
                      }
                    />
                  );
                })}

                {/* Arabic Cardinal Directions */}
                <text x="160" y="52" textAnchor="middle" className="fill-[#B9382C] dark:fill-[#E56A5D] text-[15px] font-bold">
                  ش
                </text>
                <text x="272" y="166" textAnchor="middle" className="fill-[#546A62] dark:fill-[#A4B7AF] text-[14px] font-semibold">
                  ق
                </text>
                <text x="160" y="282" textAnchor="middle" className="fill-[#546A62] dark:fill-[#A4B7AF] text-[14px] font-semibold">
                  ج
                </text>
                <text x="48" y="166" textAnchor="middle" className="fill-[#546A62] dark:fill-[#A4B7AF] text-[14px] font-semibold">
                  غ
                </text>

                {/* Degree numbers at cardinal positions */}
                <text x="160" y="68" textAnchor="middle" className="fill-[#B9382C]/80 dark:fill-[#E56A5D]/80 text-[10px] font-medium">
                  {formatDigits('0°', settings.numerals)}
                </text>
                <text x="252" y="164" textAnchor="middle" className="fill-[#546A62]/80 dark:fill-[#A4B7AF]/80 text-[10px]">
                  {formatDigits('90°', settings.numerals)}
                </text>
                <text x="160" y="264" textAnchor="middle" className="fill-[#546A62]/80 dark:fill-[#A4B7AF]/80 text-[10px]">
                  {formatDigits('180°', settings.numerals)}
                </text>
                <text x="68" y="164" textAnchor="middle" className="fill-[#546A62]/80 dark:fill-[#A4B7AF]/80 text-[10px]">
                  {formatDigits('270°', settings.numerals)}
                </text>

                {/* Qibla Bearing Pointer */}
                <g transform={`rotate(${qibla.bearing} 160 160)`}>
                  <line
                    x1="160"
                    y1="160"
                    x2="160"
                    y2="46"
                    stroke={isAligned ? '#DFBE6F' : '#C69B3C'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Arrowhead beneath Kaaba */}
                  <polygon points="160,55 153,72 167,72" fill={isAligned ? '#DFBE6F' : '#C69B3C'} />
                  {/* Stylized Kaaba Emblem at Tip */}
                  <rect
                    x="148"
                    y="29"
                    width="24"
                    height="24"
                    rx="4"
                    fill="#0B3D2E"
                    stroke="#C69B3C"
                    strokeWidth="2.5"
                  />
                  <line x1="149" y1="36" x2="171" y2="36" stroke="#C69B3C" strokeWidth="2.5" />
                  <circle cx="160" cy="160" r="11" fill="#C69B3C" />
                  <circle cx="160" cy="160" r="4.5" fill="#0B3D2E" />
                </g>
              </svg>
            </div>
          </div>

          <div className="mt-5 text-center space-y-2.5">
            {isAligned ? (
              <div className="text-sm font-bold text-[#9E7928] dark:text-[#DFBE6F]">
                أنت الآن متجه نحو القبلة المشرفة بإذن الله
              </div>
            ) : heading !== null && signedDiff !== null ? (
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#0B3D2E] dark:text-[#EDF2EE]">
                  {signedDiff > 0
                    ? `أدر الهاتف لليمين بمقدار ${formatDigits(Math.round(absDiff!), settings.numerals)}°`
                    : `أدر الهاتف لليسار بمقدار ${formatDigits(Math.round(absDiff!), settings.numerals)}°`}
                </div>
                <div className="text-xs text-[#546A62] dark:text-[#A4B7AF]">
                  اتجاه الهاتف الآن: {formatDigits(Math.round(heading), settings.numerals)}°
                  {!hasAbsoluteSensor ? ' · قراءة نسبية — حرّك الهاتف على شكل 8' : ''}
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#546A62] dark:text-[#A4B7AF]">
                المؤشر الذهبي يُشير إلى الكعبة المشرفة بالنسبة إلى الشمال الجغرافي (ش)
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleToggleCompass()}
              className={`mt-2 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold min-h-[48px] transition-colors ${
                compassActive
                  ? 'border border-[#0B3D2E]/25 dark:border-white/25 text-[#0B3D2E] dark:text-[#EDF2EE] bg-[#0B3D2E]/5 dark:bg-white/5'
                  : 'bg-[#0B3D2E] dark:bg-[#C69B3C] text-white dark:text-[#071A14]'
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>{compassActive ? 'إيقاف البوصلة الحية' : 'تفعيل بوصلة الجهاز الحية'}</span>
            </button>

            {sensorMessage && (
              <p className="text-xs text-[#546A62] dark:text-[#A4B7AF] max-w-sm mx-auto pt-1 leading-6">
                {sensorMessage}
              </p>
            )}
          </div>
        </section>

        {/* Numeric Details */}
        <section className="lg:col-span-5 space-y-3.5">
          <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5">
            <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">زاوية القبلة من الشمال</div>
            <div className="mt-1.5 text-4xl font-bold tabular-nums text-[#0B3D2E] dark:text-[#DFBE6F]">
              {formatDigits(`${Math.round(qibla.bearing)}°`, settings.numerals)}
            </div>
            <div className="mt-1 text-sm font-medium text-[#3C524A] dark:text-[#DCE6E0]">
              باتجاه {qibla.cardinal}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0D221B] border border-[#0B3D2E]/10 dark:border-white/10 p-5">
            <div className="text-xs text-[#546A62] dark:text-[#9CB1A8]">المسافة إلى الكعبة المشرفة</div>
            <div className="mt-1.5 text-3xl font-bold tabular-nums text-[#0B3D2E] dark:text-[#EDF2EE]">
              {formatDigits(qibla.distanceKm.toLocaleString('en-US'), settings.numerals)}{' '}
              <span className="text-base font-medium text-[#546A62] dark:text-[#A4B7AF]">كم</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4F6F2] dark:bg-[#091A14] border border-[#0B3D2E]/8 dark:border-white/8 p-5 text-xs leading-6 text-[#4D635B] dark:text-[#B5C6BE]">
            نصيحة لدقة البوصلة: أبعد الهاتف عن الأجسام المعدنية والأغطية المغناطيسية، وضعه أفقياً ثم حرّكه على شكل رقم 8 عند أول تشغيل لمعايرة الحساس.
          </div>
        </section>
      </div>
    </div>
  );
};
