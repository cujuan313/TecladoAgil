import { MODE_LABELS } from './ModeTabs.jsx';
import { TrashIcon, TrophyIcon } from './Icons.jsx';

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(duration) {
  return duration === 'completo' ? 'Completo' : `${duration} s`;
}

export default function HistoryPanel({ history, mode, onClear }) {
  const modeEntries = history.filter((entry) => entry.mode === mode);
  const best = modeEntries.reduce(
    (top, entry) => (entry.wpm > (top?.wpm ?? 0) ? entry : top),
    null
  );
  const recent = history.slice(0, 8);

  return (
    <section className="panel history" aria-labelledby="history-title">
      <header className="panel-head">
        <div>
          <h2 id="history-title">Tu progreso</h2>
          <p className="panel-subtitle">
            {best
              ? `Mejor marca en ${MODE_LABELS[mode].toLowerCase()}: ${best.wpm} WPM`
              : `Aún no hay marcas en ${MODE_LABELS[mode].toLowerCase()}.`}
          </p>
        </div>
        <div className="history-actions">
          {best && (
            <span className="best-badge">
              <TrophyIcon /> {best.wpm} WPM
            </span>
          )}
          {history.length > 0 && (
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => {
                if (window.confirm('¿Borrar todo el historial de pruebas?')) onClear();
              }}
            >
              <TrashIcon /> Borrar
            </button>
          )}
        </div>
      </header>

      {recent.length === 0 ? (
        <p className="empty-state">
          Todavía no hay pruebas guardadas. Completa la primera y aquí verás tu evolución.
        </p>
      ) : (
        <div className="table-scroll">
          <table className="history-table">
            <thead>
              <tr>
                <th scope="col">Modo</th>
                <th scope="col">WPM</th>
                <th scope="col">Precisión</th>
                <th scope="col">Consistencia</th>
                <th scope="col">Duración</th>
                <th scope="col">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((entry) => (
                <tr key={entry.id}>
                  <td>{MODE_LABELS[entry.mode] ?? entry.mode}</td>
                  <td className="num">{entry.wpm}</td>
                  <td className="num">{entry.accuracy}%</td>
                  <td className="num">{entry.consistency ?? '—'}%</td>
                  <td>{formatDuration(entry.duration)}</td>
                  <td className="date">{formatDate(entry.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
