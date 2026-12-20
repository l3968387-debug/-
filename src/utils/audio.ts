import type {AdhanVoiceId} from '../types';

export interface AdhanVoiceOption {
  id: AdhanVoiceId;
  name: string;
  subtitle: string;
}

export const ADHAN_VOICE_OPTIONS: AdhanVoiceOption[] = [
  {
    id: 'chime',
    name: 'نغمة تنبيه هادئة',
    subtitle: 'نغمة مُدمجة تعمل فوراً دون إنترنت',
  },
  {
    id: 'osama',
    name: 'الحاج أسامة الكربلائي',
    subtitle: 'مؤذن العتبة الحسينية المقدسة — يُضاف ملف الصوت محلياً',
  },
  {
    id: 'basim',
    name: 'الحاج باسم الكربلائي',
    subtitle: 'أذان بصوت الملا باسم الكربلائي — يُضاف ملف الصوت محلياً',
  },
  {
    id: 'custom',
    name: 'مؤذن آخر (ملف مخصص)',
    subtitle: 'أي تسجيل أذان MP3 / M4A / WAV من جهازك',
  },
];

// Audio utilities: Web Audio API serene chime/tasbih click + IndexedDB storage for per-voice Adhan audio files

const DB_NAME = 'haqibat_almumin_media';
const STORE_NAME = 'audio_files';
const LEGACY_ADHAN_KEY = 'custom_adhan';

let audioCtx: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;
let currentOscillators: OscillatorNode[] = [];
let chimeTimerId: number | null = null;
let currentHtmlAudio: HTMLAudioElement | null = null;
let customBlobUrl: string | null = null;

function voiceStorageKey(voiceId: Exclude<AdhanVoiceId, 'chime'>): string {
  return `adhan_voice_${voiceId}`;
}

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Unlocks Web Audio on the first user gesture so scheduled Adhan alerts
 * can play instantaneously when the prayer time enters.
 */
export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // ignore on restricted environments
  }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAdhanVoiceAudio(
  voiceId: Exclude<AdhanVoiceId, 'chime'>,
  file: File
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, voiceStorageKey(voiceId));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAdhanVoiceAudio(
  voiceId: Exclude<AdhanVoiceId, 'chime'>
): Promise<Blob | null> {
  try {
    const db = await openDb();
    const primary = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(voiceStorageKey(voiceId));
      req.onsuccess = () => resolve((req.result as Blob) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (primary) return primary;
    if (voiceId === 'custom') {
      return await new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(LEGACY_ADHAN_KEY);
        req.onsuccess = () => resolve((req.result as Blob) ?? null);
        req.onerror = () => reject(req.error);
      });
    }
    return null;
  } catch {
    return null;
  }
}

export async function deleteAdhanVoiceAudio(
  voiceId: Exclude<AdhanVoiceId, 'chime'>
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(voiceStorageKey(voiceId));
    if (voiceId === 'custom') {
      store.delete(LEGACY_ADHAN_KEY);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function stopAdhanAudio(): void {
  if (chimeTimerId !== null) {
    window.clearTimeout(chimeTimerId);
    chimeTimerId = null;
  }
  if (currentOscillators.length > 0) {
    for (const osc of currentOscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    }
    currentOscillators = [];
  }
  if (currentHtmlAudio) {
    currentHtmlAudio.pause();
    currentHtmlAudio.currentTime = 0;
    currentHtmlAudio = null;
  }
  if (customBlobUrl) {
    URL.revokeObjectURL(customBlobUrl);
    customBlobUrl = null;
  }
  if (currentSource) {
    try {
      currentSource.stop();
    } catch {
      // already stopped
    }
    currentSource = null;
  }
}

/**
 * Plays the selected Adhan voice if its audio file is saved locally in IndexedDB;
 * otherwise falls back immediately to a serene Hijaz-scale spiritual chime generated locally.
 */
export async function playAdhanOrChime(
  volume = 0.75,
  voiceId: AdhanVoiceId = 'chime',
  onEnded?: () => void,
  remoteUrl?: string
): Promise<'voice' | 'chime' | 'missing'> {
  stopAdhanAudio();
  const clampedVol = Math.max(0.05, Math.min(1, volume));

  if (voiceId !== 'chime') {
    const blob = await getAdhanVoiceAudio(voiceId);
    if (blob) {
      customBlobUrl = URL.createObjectURL(blob);
      const audio = new Audio(customBlobUrl);
      audio.preload = 'auto';
      audio.volume = clampedVol;
      currentHtmlAudio = audio;
      audio.onended = () => {
        stopAdhanAudio();
        onEnded?.();
      };
      try {
        await audio.play();
        return 'voice';
      } catch {
        await playSereneChime(clampedVol, onEnded);
        return 'chime';
      }
    }
    if (remoteUrl && remoteUrl.trim()) {
      const audio = new Audio(remoteUrl.trim());
      audio.preload = 'auto';
      audio.volume = clampedVol;
      currentHtmlAudio = audio;
      audio.onended = () => {
        stopAdhanAudio();
        onEnded?.();
      };
      try {
        await audio.play();
        return 'voice';
      } catch {
        await playSereneChime(clampedVol, onEnded);
        return 'chime';
      }
    }
    // Voice slot selected but no audio file uploaded yet — play calm chime immediately
    await playSereneChime(clampedVol, onEnded);
    return 'missing';
  }

  await playSereneChime(clampedVol, onEnded);
  return 'chime';
}

function playSereneChime(clampedVol: number, onEnded?: () => void): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const notes = [293.66, 311.13, 369.99, 392.0, 440.0, 369.99, 293.66];
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(clampedVol * 0.34, now);
    master.connect(ctx.destination);

    const spawned: OscillatorNode[] = [];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.65;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, start);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.08, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.95, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.45);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(master);

      osc.start(start);
      harm.start(start);
      osc.stop(start + 1.5);
      harm.stop(start + 1.5);
      spawned.push(osc, harm);
    });

    currentOscillators = spawned;
    const totalMs = (notes.length * 0.65 + 1.1) * 1000;
    chimeTimerId = window.setTimeout(() => {
      chimeTimerId = null;
      currentOscillators = [];
      onEnded?.();
    }, totalMs);
    resolve();
  });
}

export function playTasbihClick(isStageComplete = false): void {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isStageComplete ? 660 : 520, now);
    if (isStageComplete) {
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(isStageComplete ? 0.16 : 0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isStageComplete ? 0.28 : 0.065));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isStageComplete ? 0.3 : 0.07));
  } catch {
    // ignore audio context failures on restricted browsers
  }
}
