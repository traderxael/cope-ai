// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { playSoundEffect } from './soundEffects';

const originalAudioContext = window.AudioContext;

afterEach(() => {
  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    value: originalAudioContext,
  });
});

describe('playSoundEffect', () => {
  it('no reproduce nada cuando está desactivado', () => {
    expect(playSoundEffect('correct', false)).toBe(false);
  });

  it('falla en silencio si AudioContext no está disponible', () => {
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: undefined,
    });
    expect(playSoundEffect('combo', true)).toBe(false);
  });

  it('sintetiza tonos cuando AudioContext existe y está activado', () => {
    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();
    class MockAudioContext {
      currentTime = 0;
      destination = {};
      createOscillator() {
        return {
          type: 'triangle',
          frequency: { setValueAtTime: vi.fn() },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect,
        };
      }
      close = vi.fn();
    }
    Object.defineProperty(window, 'AudioContext', {
      configurable: true,
      value: MockAudioContext,
    });

    expect(playSoundEffect('combo', true)).toBe(true);
    expect(start).toHaveBeenCalledTimes(3);
    expect(stop).toHaveBeenCalledTimes(3);
  });
});
