import { useEffect, useState } from 'react';

function readStored(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Estado persistente en localStorage con mezcla superficial para objetos. */
export function useLocalStorage(key, defaultValue, legacyKey) {
  const [value, setValue] = useState(() => {
    const resolved = typeof defaultValue === 'function' ? defaultValue() : defaultValue;
    let stored = readStored(key);

    // Migración suave desde una clave anterior del proyecto.
    if (stored === undefined && legacyKey) {
      stored = readStored(legacyKey);
    }

    if (stored === undefined) return resolved;

    const next =
      isPlainObject(resolved) && isPlainObject(stored)
        ? { ...resolved, ...stored }
        : stored;

    if (legacyKey && readStored(key) === undefined) {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // sin persistencia: se mantiene en memoria
      }
    }

    return next;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // almacenamiento lleno o bloqueado: la app sigue funcionando en memoria
    }
  }, [key, value]);

  return [value, setValue];
}
