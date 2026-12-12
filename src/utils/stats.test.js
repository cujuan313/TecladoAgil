import { describe, expect, it } from 'vitest';
import {
  buildChart,
  buildResult,
  calcAccuracy,
  calcConsistency,
  calcWpm,
  countCorrect,
} from './stats.js';

describe('calcWpm', () => {
  it('considera 5 caracteres como una palabra', () => {
    expect(calcWpm(5, 60)).toBe(1);
    expect(calcWpm(250, 60)).toBe(50);
  });

  it('evita división por cero', () => {
    expect(calcWpm(100, 0)).toBe(0);
    expect(calcWpm(100, -2)).toBe(0);
  });
});

describe('calcAccuracy', () => {
  it('devuelve 100 sin pulsaciones', () => {
    expect(calcAccuracy(0, 0)).toBe(100);
  });

  it('calcula el porcentaje de acierto', () => {
    expect(calcAccuracy(100, 10)).toBe(90);
    expect(calcAccuracy(100, 100)).toBe(0);
  });

  it('nunca baja de cero', () => {
    expect(calcAccuracy(100, 130)).toBe(0);
  });
});

describe('calcConsistency', () => {
  it('devuelve 100 con velocidad constante', () => {
    expect(
      calcConsistency([
        { t: 0, len: 0 },
        { t: 1, len: 50 },
        { t: 2, len: 100 },
        { t: 3, len: 150 },
      ])
    ).toBe(100);
  });

  it('penaliza la velocidad irregular', () => {
    const consistency = calcConsistency([
      { t: 0, len: 0 },
      { t: 1, len: 25 },
      { t: 2, len: 75 },
    ]);
    expect(consistency).toBeGreaterThan(50);
    expect(consistency).toBeLessThan(100);
  });

  it('devuelve 100 cuando no hay datos suficientes', () => {
    expect(calcConsistency([{ t: 0, len: 0 }])).toBe(100);
  });
});

describe('countCorrect', () => {
  it('cuenta solo los caracteres que coinciden', () => {
    expect(countCorrect('hola', 'hola')).toBe(4);
    expect(countCorrect('holx', 'hola')).toBe(3);
    expect(countCorrect('hola!', 'hola')).toBe(4);
  });
});

describe('buildChart', () => {
  it('genera puntos por intervalo', () => {
    const chart = buildChart([
      { t: 0, len: 0, errors: 0 },
      { t: 1, len: 50, errors: 2 },
      { t: 2, len: 100, errors: 2 },
    ]);
    expect(chart).toHaveLength(2);
    // La velocidad se limita a 400 ppm para evitar picos irreales.
    expect(chart[0]).toEqual({ t: 1, wpm: 400, errors: 2 });
    expect(chart[1]).toEqual({ t: 2, wpm: 400, errors: 0 });
  });

  it('incluye un punto de reserva sin muestras', () => {
    expect(buildChart([], 12)).toEqual([{ t: 12, wpm: 0, errors: 0 }]);
  });
});

describe('buildResult', () => {
  it('calcula el resumen de una prueba perfecta', () => {
    const typed = 'a'.repeat(250);
    const result = buildResult({
      typed,
      target: typed,
      seconds: 60,
      keystrokes: 250,
      errors: 0,
      samples: [
        { t: 0, len: 0, errors: 0 },
        { t: 60, len: 250, errors: 0 },
      ],
      mode: 'texto',
      duration: 60,
    });

    expect(result.wpm).toBe(50);
    expect(result.rawWpm).toBe(50);
    expect(result.accuracy).toBe(100);
    expect(result.correctChars).toBe(250);
    expect(result.typedChars).toBe(250);
    expect(result.chart.length).toBeGreaterThan(0);
    expect(result.id).toBeTruthy();
    expect(result.mode).toBe('texto');
  });

  it('aplica la precisión al WPM neto', () => {
    const typed = 'a'.repeat(250);
    const result = buildResult({
      typed,
      target: typed,
      seconds: 60,
      keystrokes: 300,
      errors: 50,
      samples: [{ t: 0, len: 0, errors: 0 }],
      mode: 'palabras',
      duration: 'completo',
    });

    expect(result.accuracy).toBeCloseTo(83.3, 1);
    expect(result.wpm).toBe(42);
    expect(result.errors).toBe(50);
  });
});
