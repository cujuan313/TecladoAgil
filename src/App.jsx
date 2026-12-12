import { useCallback, useEffect, useState } from 'react';
import ModeTabs, { MODE_LABELS } from './components/ModeTabs.jsx';
import StatsBar from './components/StatsBar.jsx';
import TypingArea from './components/TypingArea.jsx';
import Results from './components/Results.jsx';
import HistoryPanel from './components/HistoryPanel.jsx';
import CustomTextModal from './components/CustomTextModal.jsx';
import SoundControl from './components/SoundControl.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';
import { KeyboardIcon, PencilIcon, RestartIcon } from './components/Icons.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useSound } from './hooks/useSound.js';
import { useSpotlight } from './hooks/useSpotlight.js';
import { useTypingTest } from './hooks/useTypingTest.js';

const DURATIONS = [15, 30, 60, 120, 'completo'];

const DEFAULT_SETTINGS = {
  mode: 'texto',
  duration: 60,
  punctuation: true,
  numbers: false,
  capitals: true,
  accents: true,
  sound: true,
  volume: 0.55,
  theme: 'light',
  customText: '',
};

function Toggle({ label, active, onClick }) {
  return (
    <button
      type="button"
      className={`chip chip--toggle${active ? ' chip--active' : ''}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export default function App() {
  const [settings, setSettings] = useLocalStorage(
    'tecladoagil:settings',
    () => ({
      ...DEFAULT_SETTINGS,
      theme:
        typeof window !== 'undefined' && window.matchMedia
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : 'light',
    }),
    'mecanografia:settings'
  );
  const [history, setHistory] = useLocalStorage(
    'tecladoagil:history',
    [],
    'mecanografia:history'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const spotlight = useSpotlight();

  const sound = useSound({ enabled: settings.sound, volume: settings.volume });

  const updateSettings = useCallback(
    (patch) => {
      setSettings((previous) => ({ ...previous, ...patch }));
    },
    [setSettings]
  );

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', settings.theme === 'dark' ? '#060f14' : '#eef5f6');
  }, [settings.theme]);

  const handleFinish = useCallback(
    (summary) => {
      const entry = {
        id: summary.id,
        date: summary.date,
        mode: summary.mode,
        duration: summary.duration,
        wpm: summary.wpm,
        rawWpm: summary.rawWpm,
        accuracy: summary.accuracy,
        consistency: summary.consistency,
        errors: summary.errors,
      };
      setHistory((previous) => [entry, ...previous].slice(0, 60));
    },
    [setHistory]
  );

  const test = useTypingTest({
    mode: settings.mode,
    duration: settings.duration,
    punctuation: settings.punctuation,
    numbers: settings.numbers,
    capitals: settings.capitals,
    accents: settings.accents,
    customText: settings.customText,
    onFinish: handleFinish,
    sound,
  });

  const selectMode = useCallback(
    (nextMode) => {
      if (nextMode === 'personalizado' && !settings.customText.trim()) {
        setModalOpen(true);
        return;
      }
      updateSettings({ mode: nextMode });
    },
    [settings.customText, updateSettings]
  );

  const saveCustomText = useCallback(
    (text) => {
      updateSettings({ customText: text, mode: 'personalizado' });
      setModalOpen(false);
    },
    [updateSettings]
  );

  const resetHistory = useCallback(() => setHistory([]), [setHistory]);

  const finished = test.status === 'finished' && test.result;
  const showWordSettings = settings.mode === 'palabras';
  const showAccentToggle = settings.mode !== 'personalizado';

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true">
        <span className="aurora-blob aurora-blob--one" />
        <span className="aurora-blob aurora-blob--two" />
        <span className="aurora-blob aurora-blob--three" />
      </div>

      <h1 className="sr-only">Teclado Ágil — práctica de mecanografía en español</h1>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <KeyboardIcon />
          </span>
          <span className="brand-text">
            <strong>Teclado Ágil</strong>
            <small>mecanografía en español</small>
          </span>
        </div>

        <ModeTabs mode={settings.mode} onChange={selectMode} />

        <div className="topbar-actions">
          <SoundControl
            enabled={settings.sound}
            volume={settings.volume}
            onToggle={() => updateSettings({ sound: !settings.sound })}
            onVolume={(volume) => updateSettings({ volume })}
            onPreview={() => sound.playKey()}
          />
          <ThemeToggle
            theme={settings.theme}
            onToggle={() =>
              updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
            }
          />
        </div>
      </header>

      <main className="app-main">
        <section
          className="panel test-card"
          aria-label="Prueba de mecanografía"
          ref={spotlight.ref}
          onPointerMove={spotlight.onPointerMove}
          onPointerLeave={spotlight.onPointerLeave}
        >
          {finished ? (
            <Results
              result={test.result}
              modeLabel={MODE_LABELS[settings.mode]}
              onRestart={test.restart}
            />
          ) : (
            <>
              <StatsBar
                timeValue={
                  test.remaining === null
                    ? `${Math.floor(test.elapsed)}s`
                    : `${Math.ceil(test.remaining)}s`
                }
                wpm={Math.round(test.liveWpm)}
                accuracy={Math.round(test.liveAccuracy)}
                errors={test.errors}
                progress={test.progress}
                showProgress={settings.duration === 'completo'}
              />
              <TypingArea
                target={test.target}
                typed={test.typed}
                status={test.status}
                inputRef={test.inputRef}
                onInput={test.handleInput}
                onRestart={test.restart}
              />
            </>
          )}

          <div className="card-footer">
            <div className="footer-left">
              <button type="button" className="btn btn--ghost" onClick={test.restart}>
                <RestartIcon /> Reiniciar <kbd>Tab</kbd>
              </button>
              {settings.mode === 'personalizado' && (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setModalOpen(true)}
                >
                  <PencilIcon /> Editar texto
                </button>
              )}
            </div>

            <div className="footer-settings">
              <div className="setting-group" role="group" aria-label="Duración de la prueba">
                <span className="setting-label">Duración</span>
                {DURATIONS.map((duration) => (
                  <button
                    key={duration}
                    type="button"
                    className={`chip${
                      settings.duration === duration ? ' chip--active' : ''
                    }`}
                    aria-pressed={settings.duration === duration}
                    onClick={() => updateSettings({ duration })}
                  >
                    {duration === 'completo' ? 'Completo' : `${duration} s`}
                  </button>
                ))}
              </div>

              {(showAccentToggle || showWordSettings) && (
                <div className="setting-group" role="group" aria-label="Opciones del texto">
                  {showWordSettings && (
                    <>
                      <Toggle
                        label="Puntuación"
                        active={settings.punctuation}
                        onClick={() =>
                          updateSettings({ punctuation: !settings.punctuation })
                        }
                      />
                      <Toggle
                        label="Números"
                        active={settings.numbers}
                        onClick={() => updateSettings({ numbers: !settings.numbers })}
                      />
                      <Toggle
                        label="Mayúsculas"
                        active={settings.capitals}
                        onClick={() => updateSettings({ capitals: !settings.capitals })}
                      />
                    </>
                  )}
                  {showAccentToggle && (
                    <Toggle
                      label="Tildes"
                      active={settings.accents}
                      onClick={() => updateSettings({ accents: !settings.accents })}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        <HistoryPanel
          history={history}
          mode={settings.mode}
          onClear={resetHistory}
        />
      </main>

      <footer className="app-footer">
        <span>Teclado Ágil · Practica mecanografía en español, con tildes y sin prisas.</span>
        <span>Tus datos se guardan solo en este navegador.</span>
      </footer>

      <CustomTextModal
        open={modalOpen}
        initialText={settings.customText}
        onClose={() => setModalOpen(false)}
        onSave={saveCustomText}
      />
    </div>
  );
}
