import { WORDS } from '../data/words.js';
import { TEXTS } from '../data/texts.js';
import { makePersonalLines } from '../data/personalData.js';
import { makeCodeLines } from '../data/codes.js';

const UNIQUE_WORDS = [...new Set(WORDS)];
const FALLBACK_CUSTOM =
  'Aquí puedes practicar con cualquier texto que quieras. Pega un artículo, unos apuntes o una frase que te guste y mejora tu velocidad escribiéndola una y otra vez.';

const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const pick = (list) => list[randInt(0, list.length - 1)];

/** Elimina tildes y diéresis, pero conserva la ñ. */
export function stripAccents(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0301\u0308]/g, '')
    .normalize('NFC');
}

function capitalize(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function buildSentence({ punctuation, numbers, capitals }) {
  const count = randInt(5, 11);
  const parts = [];

  for (let i = 0; i < count; i += 1) {
    let word = pick(UNIQUE_WORDS);

    if (numbers && Math.random() < 0.15) {
      word = String(randInt(1, 9999));
    }

    const shouldCapitalize =
      (i === 0 && (capitals || punctuation)) || (capitals && Math.random() < 0.05);
    if (shouldCapitalize) word = capitalize(word);

    if (punctuation && i > 0 && i < count - 1 && Math.random() < 0.12) {
      word += pick([',', ';', ':']);
    }

    parts.push(word);
  }

  let sentence = parts.join(' ');

  if (punctuation) {
    const ending = pick(['.', '.', '.', '?', '!']);
    if (ending === '?' || ending === '!') {
      const opening = ending === '?' ? '¿' : '¡';
      sentence = opening + sentence + ending;
    } else {
      sentence += ending;
    }
  }

  return sentence;
}

function generateWords(settings, targetChars) {
  const sentences = [];
  let length = 0;
  while (length < targetChars) {
    const sentence = buildSentence(settings);
    sentences.push(sentence);
    length += sentence.length + 1;
  }
  return sentences.join(' ');
}

function generateText(targetChars) {
  const parts = [];
  let length = 0;
  let pool = [...TEXTS];

  while (length < targetChars) {
    if (pool.length === 0) pool = [...TEXTS];
    const index = randInt(0, pool.length - 1);
    const paragraph = pool.splice(index, 1)[0];
    parts.push(paragraph);
    length += paragraph.length + 1;
  }

  return parts.join(' ');
}

function normalizeCustomText(raw) {
  const text = String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .normalize('NFC');

  return text.length >= 20 ? text : FALLBACK_CUSTOM;
}

/**
 * Genera el texto objetivo de una prueba.
 *
 * @param {object} options
 * @param {string} options.mode texto | palabras | datos | codigos | personalizado
 * @param {number|string} options.duration segundos o 'completo'
 * @param {boolean} options.punctuation
 * @param {boolean} options.numbers
 * @param {boolean} options.capitals
 * @param {boolean} options.accents
 * @param {string} options.customText
 * @returns {string}
 */
export function generateTest({
  mode = 'texto',
  duration = 60,
  punctuation = true,
  numbers = false,
  capitals = true,
  accents = true,
  customText = '',
}) {
  const timed = duration !== 'completo';
  const seconds = timed ? Number(duration) : 0;

  // Suficiente texto para incluso 200 ppm, con margen.
  const targetChars = timed ? Math.max(600, seconds * 20 + 500) : 0;

  let target = '';

  switch (mode) {
    case 'palabras': {
      const settings = { punctuation, numbers, capitals };
      target = generateWords(settings, timed ? targetChars : 320);
      break;
    }
    case 'datos': {
      const lines = timed ? Math.ceil(targetChars / 30) : 8;
      target = makePersonalLines(lines);
      break;
    }
    case 'codigos': {
      const lines = timed ? Math.ceil(targetChars / 24) : 8;
      target = makeCodeLines(lines);
      break;
    }
    case 'personalizado': {
      const base = normalizeCustomText(customText);
      if (!timed) {
        target = base.slice(0, 4000);
      } else {
        const parts = [];
        let length = 0;
        while (length < targetChars) {
          parts.push(base);
          length += base.length + 1;
        }
        target = parts.join(' ');
      }
      break;
    }
    case 'texto':
    default: {
      target = timed ? generateText(targetChars) : pick(TEXTS);
      break;
    }
  }

  if (!accents && mode !== 'personalizado') {
    target = stripAccents(target);
  }

  return target.replace(/\s+$/g, '');
}
