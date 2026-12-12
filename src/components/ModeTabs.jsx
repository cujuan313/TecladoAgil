export const MODES = [
  { id: 'texto', label: 'Texto', hint: 'Párrafos con tildes y puntuación' },
  { id: 'palabras', label: 'Palabras', hint: 'Palabras al azar' },
  { id: 'datos', label: 'Datos', hint: 'Nombres, correos y direcciones' },
  { id: 'codigos', label: 'Códigos', hint: 'Números, IBAN y referencias' },
  { id: 'personalizado', label: 'Mi texto', hint: 'Practica con tu propio texto' },
];

export const MODE_LABELS = Object.fromEntries(MODES.map((mode) => [mode.id, mode.label]));

export default function ModeTabs({ mode, onChange }) {
  return (
    <nav className="mode-tabs" aria-label="Modo de práctica">
      {MODES.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`mode-tab${mode === item.id ? ' mode-tab--active' : ''}`}
          aria-current={mode === item.id ? 'page' : undefined}
          title={item.hint}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
