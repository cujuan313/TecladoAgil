import { VolumeIcon, VolumeMuteIcon } from './Icons.jsx';

export default function SoundControl({ enabled, volume, onToggle, onVolume, onPreview }) {
  return (
    <div className="sound-control">
      <button
        type="button"
        className="icon-button"
        onClick={onToggle}
        aria-pressed={enabled}
        aria-label={enabled ? 'Silenciar los sonidos' : 'Activar los sonidos'}
        title={enabled ? 'Silenciar sonidos' : 'Activar sonidos'}
      >
        {enabled ? <VolumeIcon /> : <VolumeMuteIcon />}
      </button>
      <input
        type="range"
        className="volume-slider"
        min="0"
        max="100"
        step="1"
        value={Math.round(volume * 100)}
        onChange={(event) => onVolume(Number(event.target.value) / 100)}
        onPointerUp={onPreview}
        disabled={!enabled}
        aria-label="Volumen de los sonidos"
        title="Volumen"
      />
    </div>
  );
}
