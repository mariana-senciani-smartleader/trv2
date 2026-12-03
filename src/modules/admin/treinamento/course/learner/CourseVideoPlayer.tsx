import { useRef, useState } from 'react';
import { Icon } from '@smartleader/ui';
import styles from './CourseVideoPlayer.module.css';

interface CourseVideoPlayerProps {
  src: string;
  poster?: string;
  title: string;
  /** "Bloquear avanço do vídeo" · a linha do tempo deixa de ser arrastável. */
  lockSeek?: boolean;
  /** Disparado quando a reprodução chega ao fim. */
  onEnded?: () => void;
}

function clock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/**
 * Player de vídeo do curso · `<video>` de verdade com controles próprios:
 * play/pausa, linha do tempo arrastável, som e tela cheia. Tudo é botão ou
 * `input range`, então funciona por teclado.
 */
export function CourseVideoPlayer({ src, poster, title, lockSeek = false, onEnded }: CourseVideoPlayerProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const seek = (value: number) => {
    const video = videoRef.current;
    if (!video || lockSeek) return;
    video.currentTime = value;
    setTime(value);
  };

  const toggleFullscreen = () => {
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.requestFullscreen();
  };

  const percent = duration > 0 ? (time / duration) * 100 : 0;

  return (
    <div ref={frameRef} className={styles.frame} data-started={started}>
      <video
        ref={videoRef}
        className={styles.video}
        src={src}
        poster={poster}
        muted={muted}
        playsInline
        preload="metadata"
        aria-label={title}
        onClick={toggle}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
      />

      {!playing && (
        <button type="button" className={styles.bigPlay} onClick={toggle} aria-label={started ? 'Continuar vídeo' : 'Assistir vídeo'}>
          <Icon name="play" size={28} />
        </button>
      )}

      <div className={styles.controls}>
        <button type="button" className={styles.control} onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}>
          <Icon name={playing ? 'pause-circle' : 'play-circle'} size={20} />
        </button>
        <input
          type="range"
          className={styles.timeline}
          min={0}
          max={duration || 0}
          step={0.1}
          value={time}
          disabled={lockSeek}
          aria-label={lockSeek ? 'Linha do tempo · avanço bloqueado' : 'Linha do tempo'}
          aria-valuetext={`${clock(time)} de ${clock(duration)}`}
          /* Percentual preenchido da trilha · número medido, não token. */
          style={{ '--played': `${percent}%` } as React.CSSProperties}
          onChange={(event) => seek(Number(event.target.value))}
        />
        <span className={styles.time}>
          {clock(time)} / {clock(duration)}
        </span>
        <button type="button" className={styles.control} onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Ativar som' : 'Silenciar'} aria-pressed={muted}>
          <Icon name={muted ? 'volume-x' : 'volume-max'} size={20} />
        </button>
        <button type="button" className={styles.control} onClick={toggleFullscreen} aria-label="Tela cheia">
          <Icon name="maximize-01" size={20} />
        </button>
      </div>
    </div>
  );
}
