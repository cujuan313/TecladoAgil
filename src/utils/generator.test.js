import { describe, expect, it } from 'vitest';
import { generateTest, stripAccents } from './generator.js';

const base = {
  mode: 'texto',
  duration: 60,
  punctuation: true,
  numbers: false,
  capitals: true,
  accents: true,
  customText: '',
};

describe('stripAccents', () => {
  it('quita tildes y diéresis, pero conserva la ñ', () => {
    expect(stripAccents('canción pingüino niño difícil')).toBe(
      'cancion pinguino niño dificil'
    );
  });
});

describe('generateTest', () => {
  it('genera un texto completo con tildes', () => {
    const target = generateTest({ ...base, duration: 'completo' });
    expect(target.length).toBeGreaterThan(100);
    expect(/[áéíóúñü¿¡]/i.test(target)).toBe(true);
  });

  it('puede generar el texto sin tildes ni diéresis', () => {
    const target = generateTest({
      ...base,
      mode: 'palabras',
      duration: 'completo',
      accents: false,
    });
    expect(/[áéíóúüÁÉÍÓÚÜ]/.test(target)).toBe(false);
  });

  it('genera suficientes palabras para una prueba cronometrada', () => {
    const target = generateTest({ ...base, mode: 'palabras', duration: 15 });
    expect(target.length).toBeGreaterThan(500);
    expect(target.endsWith(' ')).toBe(false);
  });

  it('genera líneas de datos personales', () => {
    const target = generateTest({ ...base, mode: 'datos', duration: 'completo' });
    expect(target.split('\n').length).toBeGreaterThan(4);
    expect(target).toContain('Nombre:');
    expect(target).toContain('Correo:');
    expect(target).toContain('Dirección:');
  });

  it('genera líneas de códigos', () => {
    const target = generateTest({ ...base, mode: 'codigos', duration: 'completo' });
    expect(target.split('\n').length).toBeGreaterThan(4);
    expect(target).toMatch(/\d{3,}/);
  });

  it('usa el texto personalizado del usuario', () => {
    const customText = 'Texto de prueba con tildes: canción, pingüino y mañana.';
    const target = generateTest({
      ...base,
      mode: 'personalizado',
      duration: 'completo',
      customText,
    });
    expect(target).toBe(customText);
  });

  it('repite el texto personalizado cuando la prueba es cronometrada', () => {
    const target = generateTest({
      ...base,
      mode: 'personalizado',
      duration: 30,
      customText: 'Una frase corta para practicar.',
    });
    expect(target.length).toBeGreaterThan(500);
  });

  it('nunca termina con espacios ni saltos de línea', () => {
    for (const mode of ['texto', 'palabras', 'datos', 'codigos']) {
      const target = generateTest({ ...base, mode, duration: 30 });
      expect(target).not.toMatch(/\s$/);
    }
  });
});
