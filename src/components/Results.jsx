import { useEffect, useId, useMemo, useRef } from 'react';
import { SparkIcon } from './Icons.jsx';
import { useCountUp } from '../hooks/useCountUp.js';

const CONFETTI_COLORS = ['#2dd4bf', '#22d3ee', '#818cf8', '#a7f3d0', '#67e8f9'];

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function headline(wpm, accuracy) {
  if (accuracy >= 99 && wpm >= 40) return 'Precisión impecable.';
  if (wpm >= 90) return 'Velocidad de vértigo.';
  if (wpm >= 65) return 'Buen ritmo.';
  if (wpm >= 45) return 'Vas por buen camino.';
  return 'Cada prueba cuenta.';
}

function durationLabel(duration) {
  return duration === 'completo' ? 'Texto completo' : `${duration} s`;
}

function WpmChart({ points, seconds }) {
  const gradientId = useId().replace(/[:]/g, '');
  const width = 640;
  const height = 190;
  const padX = 34;
  const padTop = 16;
  const padBottom = 26;

  const maxWpm = Math.max(40, Math.ceil(Math.max(...points.map((point) => point.wpm)) / 20) * 20);
  const maxT = Math.max(seconds, ...points.map((point) => point.t), 1);
  const plotBottom = height - padBottom;

  const x = (t) => padX + (t / maxT) * (width - padX - 10);
  const y = (wpm) => plotBottom - (wpm / maxWpm) * (plotBottom - padTop);

  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(point.t).toFixed(1)},${y(point.wpm).toFixed(1)}`)
    .join(' ');

  const area = `${line} L${x(maxT).toFixed(1)},${plotBottom} L${x(0).toFixed(1)},${plotBottom} Z`;
  const errorPoints = points.filter((point) => point.errors > 0);

  return (
    <figure className="chart">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Velocidad a lo largo de la prueba, máximo ${maxWpm} palabras por minuto`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="55%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio) => {
          const value = Math.round(maxWpm * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padX}
                x2={width - 10}
                y1={y(value)}
                y2={y(value)}
                className="chart-grid"
              />
              <text x={4} y={y(value) + 3} className="chart-axis">
                {value}
              </text>
            </g>
          );
        })}

        <path d={area} className="chart-area" />
        <path
          d={line}
          className="chart-line"
          pathLength="1"
          stroke={`url(#${gradientId})`}
        />

        {errorPoints.map((point, index) => (
          <circle
            key={`e${index}`}
            cx={x(point.t)}
            cy={y(point.wpm)}
            r="3"
            className="chart-error-dot"
            style={{ animationDelay: `${0.5 + index * 0.04}s` }}
          />
        ))}

        <text x={padX} y={height - 8} className="chart-axis">
          0 s
        </text>
        <text x={width - 10} y={height - 8} className="chart-axis" textAnchor="end">
          {Math.round(seconds)} s
        </text>
      </svg>
      <figcaption className="chart-legend">
        <span><i className="legend-dot legend-dot--wpm" /> Velocidad</span>
        <span><i className="legend-dot legend-dot--error" /> Errores</span>
      </figcaption>
    </figure>
  );
}

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 26 }, (_, index) => ({
        id: index,
        left: 4 + Math.random() * 92,
        delay: Math.random() * 0.35,
        duration: 1.1 + Math.random() * 0.8,
        drift: `${(Math.random() - 0.5) * 190}px`,
        size: 5 + Math.random() * 7,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            width: `${piece.size}px`,
            height: `${piece.size * 0.55}px`,
            background: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--dx': piece.drift,
          }}
        />
      ))}
    </div>
  );
}

export default function Results({ result, modeLabel, onRestart }) {
  const buttonRef = useRef(null);
  const reduceMotion = prefersReducedMotion();

  const wpm = useCountUp(result.wpm, { duration: 950 });
  const rawWpm = useCountUp(result.rawWpm, { duration: 900 });
  const accuracy = useCountUp(result.accuracy, { decimals: 1 });
  const consistency = useCountUp(result.consistency);
  const errors = useCountUp(result.errors);
  const seconds = useCountUp(result.seconds, { decimals: 1 });

  useEffect(() => {
    buttonRef.current?.focus();
  }, []);

  return (
    <div className="results">
      <div className="results-head">
        <span className="eyebrow">
          <SparkIcon /> Prueba completada · {modeLabel} · {durationLabel(result.duration)}
        </span>
        <h2>{headline(result.wpm, result.accuracy)}</h2>
      </div>

      <div className="score">
        {!reduceMotion && <Confetti />}
        <div className="score-main">
          <strong>{wpm}</strong>
          <span>wpm</span>
        </div>
        <p className="score-sub">
          Bruto {rawWpm} WPM · {result.correctChars} de {result.typedChars} caracteres correctos
        </p>
      </div>

      <dl className="result-grid">
        <div>
          <dt>Precisión</dt>
          <dd>{accuracy}%</dd>
        </div>
        <div>
          <dt>Consistencia</dt>
          <dd>{consistency}%</dd>
        </div>
        <div>
          <dt>Errores</dt>
          <dd>{errors}</dd>
        </div>
        <div>
          <dt>Tiempo</dt>
          <dd>{seconds.toFixed(1)} s</dd>
        </div>
      </dl>

      <WpmChart points={result.chart} seconds={result.seconds} />

      <div className="results-actions">
        <button ref={buttonRef} type="button" className="btn btn--primary" onClick={onRestart}>
          Repetir prueba
        </button>
        <span className="results-tip">Tu resultado se guardó en el historial.</span>
      </div>
    </div>
  );
}
