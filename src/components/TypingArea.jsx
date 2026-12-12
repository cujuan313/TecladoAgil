import { useLayoutEffect, useMemo, useRef, useState } from 'react';

function buildTokens(text) {
  const tokens = [];
  let index = 0;

  while (index < text.length) {
    const char = text[index];

    if (char === '\n') {
      tokens.push({ type: 'newline', index, key: `n${index}` });
      index += 1;
      continue;
    }

    if (char === ' ') {
      tokens.push({ type: 'space', index, key: `s${index}` });
      index += 1;
      continue;
    }

    let end = index;
    while (end < text.length && text[end] !== ' ' && text[end] !== '\n') end += 1;
    tokens.push({
      type: 'word',
      start: index,
      text: text.slice(index, end),
      key: `w${index}`,
    });
    index = end;
  }

  return tokens;
}

function Char({ index, display, targetChar, typed, status }) {
  const typedChar = index < typed.length ? typed[index] : null;
  let className = 'ch';

  if (index < typed.length) {
    className += typedChar === targetChar ? ' ch--ok' : ' ch--bad';
  } else if (index === typed.length && status !== 'finished') {
    className += ' ch--active';
  }

  if (display === '\n') className += ' ch--nl';

  return (
    <span className={className}>
      {display === '\n' ? '↵' : display}
    </span>
  );
}

export default function TypingArea({
  target,
  typed,
  status,
  inputRef,
  onInput,
  onRestart,
}) {
  const [focused, setFocused] = useState(false);
  const trackRef = useRef(null);
  const tokens = useMemo(() => buildTokens(target), [target]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const active = track.querySelector('.ch--active');
    if (!active) return;

    // offsetTop de un carácter inline incluye el medio interlineado, así que
    // se avanza en líneas completas para no recortar la línea activa.
    const lineHeight = Number.parseFloat(window.getComputedStyle(track).lineHeight) || 0;
    if (!lineHeight) return;

    const lineIndex = Math.round(active.offsetTop / lineHeight);
    track.style.transform = `translateY(${-lineIndex * lineHeight}px)`;
  }, [typed, target]);

  const handleKeyDown = (event) => {
    if (event.key === 'Tab') {
      if (event.shiftKey) return;
      event.preventDefault();
      onRestart?.();
      return;
    }

    // AltGr (necesario para @, #, €, |…) se reporta como Ctrl+Alt en Windows.
    // En macOS, Option se usa para tildes y caracteres especiales: se permite.
    const altGraph = event.getModifierState?.('AltGraph') ?? false;

    // La prueba es de escritura secuencial: se ignoran atajos y navegación.
    if ((event.ctrlKey || event.metaKey) && !altGraph) {
      event.preventDefault();
      return;
    }

    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'Home',
        'End',
        'PageUp',
        'PageDown',
        'Delete',
        'Insert',
      ].includes(event.key)
    ) {
      event.preventDefault();
      return;
    }

    if (event.key === 'Enter' && target[typed.length] !== '\n') {
      event.preventDefault();
    }
  };

  const multiline = target.includes('\n');

  return (
    <div className="typing-shell">
      <div className="words-viewport" aria-hidden="true">
        <div className="words-track" ref={trackRef}>
          {tokens.map((token) => {
            if (token.type === 'word') {
              const chars = [...token.text];
              return (
                <span className="word" key={token.key}>
                  {chars.map((char, offset) => (
                    <Char
                      key={`${token.key}-${offset}`}
                      index={token.start + offset}
                      display={char}
                      targetChar={char}
                      typed={typed}
                      status={status}
                    />
                  ))}
                </span>
              );
            }

            if (token.type === 'space') {
              return (
                <Char
                  key={token.key}
                  index={token.index}
                  display=" "
                  targetChar=" "
                  typed={typed}
                  status={status}
                />
              );
            }

            return (
              <span className="line-break" key={token.key}>
                <Char
                  index={token.index}
                  display="\n"
                  targetChar="\n"
                  typed={typed}
                  status={status}
                />
                <br />
              </span>
            );
          })}
        </div>
      </div>

      <textarea
        ref={inputRef}
        className="type-input"
        aria-label="Escribe el texto que aparece en pantalla"
        autoCapitalize="none"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        onInput={onInput}
        onKeyDown={handleKeyDown}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
        onBeforeInput={(event) => {
          const inputType = event.nativeEvent?.inputType;
          if (inputType === 'insertFromPaste' || inputType === 'insertFromDrop') {
            event.preventDefault();
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />

      <p className="typing-hint">
        {!focused && 'Haz clic en el texto y empieza a escribir.'}
        {focused &&
          status === 'idle' &&
          `Escribe el texto tal como aparece.${multiline ? ' Pulsa Enter al final de cada línea.' : ''} Pulsa Tab para reiniciar.`}
        {focused && status === 'running' && 'Pulsa Tab para reiniciar la prueba.'}
      </p>
    </div>
  );
}
