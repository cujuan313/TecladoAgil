import { useCallback, useEffect, useRef } from 'react';

/**
 * Sonidos sintetizados con Web Audio API: no requiere archivos externos.
 * El AudioContext se crea con el primer gesto del usuario.
 */
export function useSound({ enabled, volume }) {
  const enabledRef = useRef(enabled);
  const volumeRef = useRef(volume);
  const ctxRef = useRef(null);
  const noiseRef = useRef(null);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;

    if (!ctxRef.current) ctxRef.current = new AudioCtor();
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const getNoise = useCallback((ctx) => {
    if (noiseRef.current) return noiseRef.current;
    const length = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    noiseRef.current = buffer;
    return buffer;
  }, []);

  const playKey = useCallback(() => {
    if (!enabledRef.current || volumeRef.current <= 0) return;
    const ctx = getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const vol = volumeRef.current;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150 + Math.random() * 90, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.035);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.1 * vol, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();
    source.buffer = getNoise(ctx);
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    noiseGain.gain.setValueAtTime(0.05 * vol, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
    source.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    source.start(t);
    source.stop(t + 0.025);
  }, [getContext, getNoise]);

  const playError = useCallback(() => {
    if (!enabledRef.current || volumeRef.current <= 0) return;
    const ctx = getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const vol = volumeRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.13);
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09 * vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  }, [getContext]);

  const playFinish = useCallback(() => {
    if (!enabledRef.current || volumeRef.current <= 0) return;
    const ctx = getContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const vol = volumeRef.current;
    const notes = [523.25, 659.25, 987.77];

    notes.forEach((frequency, index) => {
      const start = t + index * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.09 * vol, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }, [getContext]);

  return { playKey, playError, playFinish };
}
