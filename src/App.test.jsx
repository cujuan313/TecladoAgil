// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

async function mount() {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<App />);
  });
  return { container, root };
}

async function unmount(root, container) {
  await act(async () => {
    root.unmount();
  });
  container.remove();
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('monta la interfaz con el área de escritura y las estadísticas', async () => {
    const { container, root } = await mount();

    expect(container.querySelector('.words-track')).toBeTruthy();
    expect(container.querySelector('.type-input')).toBeTruthy();
    expect(container.textContent).toContain('Teclado Ágil');
    expect(container.querySelectorAll('.stat')).toHaveLength(4);
    expect(container.querySelectorAll('.ch').length).toBeGreaterThan(50);

    await unmount(root, container);
  });

  it('permite escribir un carácter y reiniciar con Tab', async () => {
    const { container, root } = await mount();
    const textarea = container.querySelector('.type-input');
    const track = container.querySelector('.words-track');
    const firstChar = track.textContent[0];

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      ).set;
      setter.call(textarea, firstChar);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(container.querySelectorAll('.ch--ok')).toHaveLength(1);

    await act(async () => {
      textarea.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })
      );
    });

    expect(container.querySelectorAll('.ch--ok')).toHaveLength(0);
    expect(textarea.value).toBe('');

    await unmount(root, container);
  });

  it('cambia de modo y muestra los ajustes de palabras', async () => {
    const { container, root } = await mount();
    const wordsTab = [...container.querySelectorAll('.mode-tab')].find(
      (button) => button.textContent === 'Palabras'
    );

    await act(async () => {
      wordsTab.click();
    });

    expect(wordsTab.className).toContain('mode-tab--active');
    expect(container.textContent).toContain('Puntuación');
    expect(container.textContent).toContain('Mayúsculas');

    await unmount(root, container);
  });

  it('cambia el tema y lo guarda en localStorage', async () => {
    const { container, root } = await mount();
    const toggle = container.querySelector('button[aria-label^="Cambiar a tema"]');
    const initialTheme = document.documentElement.dataset.theme;

    await act(async () => {
      toggle.click();
    });

    const expected = initialTheme === 'dark' ? 'light' : 'dark';
    expect(document.documentElement.dataset.theme).toBe(expected);

    const stored = JSON.parse(window.localStorage.getItem('tecladoagil:settings'));
    expect(stored.theme).toBe(expected);

    await unmount(root, container);
  });

  it('migra los ajustes y el historial desde las claves anteriores', async () => {
    const previousSettings = { theme: 'dark', duration: 30, accents: false };
    const previousHistory = [
      {
        id: 'vieja',
        date: '2026-01-01T10:00:00.000Z',
        mode: 'texto',
        duration: 30,
        wpm: 52,
        rawWpm: 57,
        accuracy: 96.5,
        consistency: 81,
        errors: 2,
      },
    ];

    window.localStorage.setItem('mecanografia:settings', JSON.stringify(previousSettings));
    window.localStorage.setItem('mecanografia:history', JSON.stringify(previousHistory));

    const { container, root } = await mount();

    expect(document.documentElement.dataset.theme).toBe('dark');

    const migratedSettings = JSON.parse(window.localStorage.getItem('tecladoagil:settings'));
    expect(migratedSettings.duration).toBe(30);
    expect(migratedSettings.accents).toBe(false);
    expect(migratedSettings.theme).toBe('dark');

    const migratedHistory = JSON.parse(window.localStorage.getItem('tecladoagil:history'));
    expect(migratedHistory).toHaveLength(1);
    expect(migratedHistory[0].wpm).toBe(52);

    await unmount(root, container);
  });
});
