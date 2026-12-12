/** Palabras por minuto a partir de caracteres y segundos (5 caracteres = 1 palabra). */
export function calcWpm(chars, seconds) {
  if (!seconds || seconds <= 0) return 0;
  return (chars / 5) / (seconds / 60);
}

/** Precisión en porcentaje a partir de pulsaciones y errores acumulados. */
export function calcAccuracy(keystrokes, errors) {
  if (!keystrokes) return 100;
  const correct = Math.max(0, keystrokes - errors);
  return Math.max(0, Math.min(100, (correct / keystrokes) * 100));
}

/**
 * Consistencia tipo Monkeytype: 100 menos el coeficiente de variación
 * de la velocidad de cada intervalo.
 */
export function calcConsistency(samples) {
  const speeds = [];

  for (let i = 1; i < samples.length; i += 1) {
    const dt = samples[i].t - samples[i - 1].t;
    if (dt <= 0) continue;
    const chars = Math.max(0, samples[i].len - samples[i - 1].len);
    speeds.push((chars / 5) / (dt / 60));
  }

  if (speeds.length < 2) return 100;

  const mean = speeds.reduce((sum, value) => sum + value, 0) / speeds.length;
  if (!mean) return 0;

  const variance =
    speeds.reduce((sum, value) => sum + (value - mean) ** 2, 0) / speeds.length;
  const cv = Math.sqrt(variance) / mean;

  return Math.max(0, Math.min(100, (1 - cv) * 100));
}

export function countCorrect(typed, target) {
  let correct = 0;
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === target[i]) correct += 1;
  }
  return correct;
}

export function buildChart(samples, fallbackSeconds = 0) {
  const points = [];

  for (let i = 1; i < samples.length; i += 1) {
    const dt = samples[i].t - samples[i - 1].t;
    if (dt <= 0) continue;
    const chars = Math.max(0, samples[i].len - samples[i - 1].len);
    const raw = calcWpm(chars, dt);
    points.push({
      t: Number(samples[i].t.toFixed(2)),
      wpm: Math.round(Math.min(raw, 400)),
      errors: Math.max(0, samples[i].errors - samples[i - 1].errors),
    });
  }

  if (points.length === 0) {
    points.push({ t: Number(fallbackSeconds.toFixed(2)), wpm: 0, errors: 0 });
  }

  return points;
}

/**
 * Construye el resumen final de una prueba.
 */
export function buildResult({
  typed,
  target,
  seconds,
  keystrokes,
  errors,
  samples,
  mode,
  duration,
}) {
  const safeSeconds = Math.max(0.2, seconds);
  const accuracy = calcAccuracy(keystrokes, errors);
  const rawWpm = calcWpm(typed.length, safeSeconds);
  const wpm = rawWpm * (accuracy / 100);
  const chart = buildChart(samples, safeSeconds);

  return {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    date: new Date().toISOString(),
    mode,
    duration,
    seconds: safeSeconds,
    wpm: Math.round(wpm),
    rawWpm: Math.round(rawWpm),
    accuracy: Math.round(accuracy * 10) / 10,
    consistency: Math.round(calcConsistency(samples)),
    errors,
    keystrokes,
    correctChars: countCorrect(typed, target),
    typedChars: typed.length,
    chart,
  };
}
