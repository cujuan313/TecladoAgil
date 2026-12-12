export default function StatsBar({ timeValue, wpm, accuracy, errors, progress, showProgress }) {
  return (
    <div className="stats-wrap">
      <div className="stats">
        <div className="stat">
          <span className="stat-label">Tiempo</span>
          <strong className="stat-value">{timeValue}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">WPM</span>
          <strong className="stat-value stat-value--accent">{wpm}</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Precisión</span>
          <strong className="stat-value">{accuracy}%</strong>
        </div>
        <div className="stat">
          <span className="stat-label">Errores</span>
          <strong className="stat-value">{errors}</strong>
        </div>
      </div>
      {showProgress && (
        <div
          className="test-progress"
          role="progressbar"
          aria-label="Progreso del texto"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round((progress || 0) * 100)}
        >
          <span style={{ width: `${(progress || 0) * 100}%` }} />
        </div>
      )}
    </div>
  );
}
