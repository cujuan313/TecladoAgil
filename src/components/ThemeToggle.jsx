import { MoonIcon, SunIcon } from './Icons.jsx';

export default function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      className="icon-button"
      onClick={onToggle}
      aria-label={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={dark ? 'Tema claro' : 'Tema oscuro'}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
