import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateTest } from '../utils/generator.js';
import { buildResult } from '../utils/stats.js';

/**
 * Motor de la prueba: texto objetivo, entrada del usuario, temporizador,
 * estadísticas en vivo y resultado final.
 */
export function useTypingTest({
  mode,
  duration,
  punctuation,
  numbers,
  capitals,
  accents,
  customText,
  onFinish,
  sound,
}) {
  const [seed, setSeed] = useState(0);
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState('idle'); // idle | running | finished
  const [elapsed, setElapsed] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [result, setResult] = useState(null);

  const target = useMemo(
    () =>
      generateTest({
        mode,
        duration,
        punctuation,
        numbers,
        capitals,
        accents,
        customText,
      }),
    // `seed` fuerza un texto nuevo al reiniciar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode, duration, punctuation, numbers, capitals, accents, customText, seed]
  );

  const inputRef = useRef(null);
  const typedRef = useRef('');
  const statusRef = useRef('idle');
  const startRef = useRef(0);
  const keystrokesRef = useRef(0);
  const errorsRef = useRef(0);
  const samplesRef = useRef([]);
  const targetRef = useRef(target);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const reset = useCallback(() => {
    finishedRef.current = false;
    typedRef.current = '';
    statusRef.current = 'idle';
    startRef.current = 0;
    keystrokesRef.current = 0;
    errorsRef.current = 0;
    samplesRef.current = [];

    setTyped('');
    setStatus('idle');
    setElapsed(0);
    setKeystrokes(0);
    setErrorCount(0);
    setResult(null);

    if (inputRef.current) inputRef.current.value = '';
  }, []);

  // Cada texto nuevo reinicia la prueba.
  useEffect(() => {
    targetRef.current = target;
    reset();
  }, [target, reset]);

  // Recupera el foco al empezar o reiniciar.
  useEffect(() => {
    if (status === 'idle') inputRef.current?.focus();
  }, [status, target]);

  function finishTest(elapsedMs) {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const seconds = Math.max(0.5, elapsedMs / 1000);
    const samples = [...samplesRef.current];
    if (samples.length === 0) samples.push({ t: 0, len: 0, errors: 0 });
    samples.push({
      t: seconds,
      len: typedRef.current.length,
      errors: errorsRef.current,
    });

    const summary = buildResult({
      typed: typedRef.current,
      target: targetRef.current,
      seconds,
      keystrokes: keystrokesRef.current,
      errors: errorsRef.current,
      samples,
      mode,
      duration,
    });

    setElapsed(seconds);
    setStatus('finished');
    statusRef.current = 'finished';
    setResult(summary);
    sound?.playFinish?.();
    onFinishRef.current?.(summary);
  }

  useEffect(() => {
    if (status !== 'running') return undefined;

    const id = window.setInterval(() => {
      const seconds = (performance.now() - startRef.current) / 1000;
      setElapsed(seconds);

      const samples = samplesRef.current;
      const last = samples[samples.length - 1];
      if (!last || seconds - last.t >= 1) {
        samples.push({
          t: seconds,
          len: typedRef.current.length,
          errors: errorsRef.current,
        });
      }

      if (duration !== 'completo' && seconds >= duration) {
        finishTest(duration * 1000);
      }
    }, 100);

    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, duration]);

  function handleInput(event) {
    const element = event.currentTarget;

    if (statusRef.current === 'finished') {
      element.value = typedRef.current;
      return;
    }

    const value = element.value;
    const previous = typedRef.current;

    if (value.length > previous.length) {
      if (statusRef.current === 'idle') {
        statusRef.current = 'running';
        setStatus('running');
        startRef.current = performance.now();
        samplesRef.current = [{ t: 0, len: 0, errors: 0 }];
      }

      const added = value.slice(previous.length);
      let newErrors = 0;
      for (let i = 0; i < added.length; i += 1) {
        if (targetRef.current[previous.length + i] !== added[i]) newErrors += 1;
      }

      keystrokesRef.current += added.length;
      errorsRef.current += newErrors;
      setKeystrokes(keystrokesRef.current);
      setErrorCount(errorsRef.current);

      if (newErrors > 0) sound?.playError?.();
      sound?.playKey?.();

      let next = value;
      if (next.length > targetRef.current.length) {
        next = next.slice(0, targetRef.current.length);
      }

      typedRef.current = next;
      setTyped(next);
      if (next !== element.value) element.value = next;

      if (next.length >= targetRef.current.length) {
        finishTest(performance.now() - startRef.current);
      }
      return;
    }

    // Borrado o sustitución: se permite corregir, pero los errores ya cuentan.
    typedRef.current = value;
    setTyped(value);
  }

  const restart = useCallback(() => {
    reset();
    setSeed((value) => value + 1);
  }, [reset]);

  const elapsedSafe = status === 'idle' ? 0 : elapsed;
  const liveRaw = elapsedSafe > 0 ? (typed.length / 5) / (elapsedSafe / 60) : 0;
  const liveAccuracy = keystrokes
    ? Math.max(0, ((keystrokes - errorCount) / keystrokes) * 100)
    : 100;
  const liveWpm = liveRaw * (liveAccuracy / 100);
  const remaining =
    duration === 'completo' ? null : Math.max(0, duration - elapsedSafe);
  const progress = target.length ? Math.min(1, typed.length / target.length) : 0;

  return {
    target,
    typed,
    status,
    elapsed,
    result,
    liveWpm,
    liveAccuracy,
    keystrokes,
    errors: errorCount,
    remaining,
    progress,
    inputRef,
    restart,
    handleInput,
  };
}
