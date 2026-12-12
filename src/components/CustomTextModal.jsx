import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from './Icons.jsx';

const SAMPLE_TEXT =
  'Escribe aquí el texto que quieras practicar. Puede ser un artículo, unos apuntes, un poema o una frase que te guste repetir. Cuanto más practiques con textos reales, más fácil te resultará escribir rápido y sin errores.';

export default function CustomTextModal({ open, initialText, onClose, onSave }) {
  const [text, setText] = useState('');
  const areaRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (open) setText(initialText || '');
  }, [open, initialText]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const id = window.setTimeout(() => {
      areaRef.current?.focus();
      areaRef.current?.setSelectionRange(0, 0);
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), textarea, input, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const trimmed = text.trim();
  const canSave = trimmed.length >= 20;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-text-title"
        ref={dialogRef}
      >
        <header className="modal-head">
          <div>
            <h2 id="custom-text-title">Practica con tu propio texto</h2>
            <p>Pega un texto de al menos 20 caracteres. Se guardará solo en este navegador.</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar">
            <CloseIcon />
          </button>
        </header>

        <textarea
          ref={areaRef}
          className="custom-textarea"
          value={text}
          maxLength={4000}
          onChange={(event) => setText(event.target.value)}
          placeholder="Pega o escribe aquí tu texto…"
          aria-label="Texto personalizado"
        />

        <div className="modal-meta">
          <span>{text.length} caracteres</span>
          <button
            type="button"
            className="link-button"
            onClick={() => setText(SAMPLE_TEXT)}
          >
            Usar un ejemplo
          </button>
        </div>

        <footer className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!canSave}
            onClick={() => onSave(trimmed)}
          >
            Practicar este texto
          </button>
        </footer>
      </div>
    </div>
  );
}
