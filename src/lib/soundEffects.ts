/**
 * Efectos de sonido breves sintetizados con Web Audio API.
 * Sin archivos externos ni red; apagado por defecto y silencioso si el
 * navegador no soporta AudioContext.
 */

export type SoundEffectKind =
  | 'correct'
  | 'combo'
  | 'wrong'
  | 'levelUp'
  | 'complete';

interface ToneStep {
  frequency: number;
  duration: number;
  delay: number;
  gain: number;
  type?: OscillatorType;
}

const EFFECT_PATTERNS: Record<SoundEffectKind, ToneStep[]> = {
  correct: [
    { frequency: 523.25, duration: 0.09, delay: 0, gain: 0.06, type: 'triangle' },
    { frequency: 659.25, duration: 0.14, delay: 0.07, gain: 0.06, type: 'triangle' },
  ],
  combo: [
    { frequency: 587.33, duration: 0.08, delay: 0, gain: 0.06, type: 'triangle' },
    { frequency: 783.99, duration: 0.09, delay: 0.06, gain: 0.06, type: 'triangle' },
    { frequency: 1046.5, duration: 0.16, delay: 0.12, gain: 0.07, type: 'triangle' },
  ],
  wrong: [
    { frequency: 240, duration: 0.14, delay: 0, gain: 0.045, type: 'sine' },
    { frequency: 196, duration: 0.18, delay: 0.09, gain: 0.04, type: 'sine' },
  ],
  levelUp: [
    { frequency: 440, duration: 0.1, delay: 0, gain: 0.06, type: 'triangle' },
    { frequency: 554.37, duration: 0.1, delay: 0.08, gain: 0.06, type: 'triangle' },
    { frequency: 659.25, duration: 0.1, delay: 0.16, gain: 0.06, type: 'triangle' },
    { frequency: 880, duration: 0.24, delay: 0.24, gain: 0.07, type: 'triangle' },
  ],
  complete: [
    { frequency: 523.25, duration: 0.1, delay: 0, gain: 0.06, type: 'triangle' },
    { frequency: 659.25, duration: 0.1, delay: 0.08, gain: 0.06, type: 'triangle' },
    { frequency: 783.99, duration: 0.22, delay: 0.16, gain: 0.07, type: 'triangle' },
  ],
};

function getAudioContextConstructor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null;
  const win = window as typeof window & {
    webkitAudioContext?: new () => AudioContext;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export function playSoundEffect(
  kind: SoundEffectKind,
  enabled: boolean,
): boolean {
  if (!enabled) return false;
  const AudioCtx = getAudioContextConstructor();
  if (!AudioCtx) return false;

  try {
    const context = new AudioCtx();
    const now = context.currentTime;
    const steps = EFFECT_PATTERNS[kind];
    let endAt = now;

    for (const step of steps) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = step.type ?? 'triangle';
      oscillator.frequency.setValueAtTime(step.frequency, now + step.delay);
      gain.gain.setValueAtTime(0.0001, now + step.delay);
      gain.gain.exponentialRampToValueAtTime(step.gain, now + step.delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + step.delay + step.duration,
      );
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + step.delay);
      oscillator.stop(now + step.delay + step.duration + 0.02);
      endAt = Math.max(endAt, now + step.delay + step.duration + 0.05);
    }

    const closeAfterMs = Math.max(100, Math.ceil((endAt - now) * 1000) + 50);
    window.setTimeout(() => {
      void context.close?.();
    }, closeAfterMs);
    return true;
  } catch {
    return false;
  }
}
