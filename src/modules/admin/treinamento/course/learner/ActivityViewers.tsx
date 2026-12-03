import { useMemo, useState } from 'react';
import { AcademyMediaPreview, Button, Icon } from '@smartleader/ui';
import type { Episode, VideoContent } from '../../universidade/lib/content-data';
import { VideoPlayerModal } from '../../universidade/components/video-player-modal';
import { sessionFileUrl } from '../data/courseStore';
import { courseTitleOrDefault } from '../rules/course';
import { parseDuration } from '../rules/duration';
import { canSelfComplete } from '../rules/progress';
import type { Activity, Course } from '../types';
import { CourseVideoPlayer } from './CourseVideoPlayer';
import { ScormLesson } from './ScormLesson';
import styles from './CourseLearner.module.css';

export interface ViewerProps {
  course: Course;
  activity: Activity;
  /** Posição da atividade no curso (1 em diante) · numera o episódio no player. */
  position: number;
  completed: boolean;
  onComplete: () => void;
  /** Avança pra próxima atividade (usado pelo fim do vídeo). */
  onNext: () => void;
  /**
   * Avisa a casca que o viewer abriu uma camada própria sobre a tela · hoje só
   * o player simulado de vídeo e áudio. Enquanto ela estiver aberta, o curso
   * segura comemoração: a tela de "Episódio concluído" é o fim da atividade e
   * um modal por cima dela esconderia o resumo do que a pessoa aprendeu.
   */
  onOverlayChange?: (open: boolean) => void;
}

function CompleteButton({ completed, onComplete, label = 'Concluir' }: { completed: boolean; onComplete: () => void; label?: string }) {
  if (completed) {
    return (
      <span className={styles.doneTag}>
        <Icon name="check-circle" size={16} />
        Atividade concluída
      </span>
    );
  }
  return (
    <Button variant="primary" iconLeading={<Icon name="check" size={16} />} onClick={onComplete}>
      {label}
    </Button>
  );
}

/** Lição SCORM · lição em etapas (`ScormLesson`); sem seções, mostra o pacote. */
export function ScormViewer({ activity, completed, onComplete }: ViewerProps) {
  const sections = activity.sections ?? [];
  if (sections.length > 0) {
    return (
      <div className={styles.viewer}>
        <ScormLesson title={activity.title} sections={sections} completed={completed} onComplete={onComplete} />
      </div>
    );
  }
  return (
    <div className={styles.viewer}>
      <div className={styles.placeholder}>
        <Icon name="package" size={28} />
        <span>Pacote {activity.file?.name ?? 'SCORM'} · o conteúdo interativo é exibido aqui.</span>
      </div>
      <div className={styles.viewerActions}>
        <CompleteButton completed={completed} onComplete={onComplete} />
      </div>
    </div>
  );
}

/** PDF/PPT · visor com paginação e conclusão pelo botão "Concluir". */
export function DocumentViewer({ activity, completed, onComplete }: ViewerProps) {
  const url = sessionFileUrl(activity.file?.id) ?? activity.file?.url ?? null;
  return (
    <div className={styles.viewer}>
      <div className={styles.document}>
        <div className={styles.documentBar}>
          <span>{activity.file?.name ?? 'Documento'}</span>
          {url && (
            <a href={url} target="_blank" rel="noreferrer">
              Abrir em nova aba
            </a>
          )}
        </div>
        {url ? (
          <iframe className={styles.documentFrame} src={url} title={activity.title} />
        ) : (
          <div className={styles.placeholder}>
            <Icon name="file-06" size={28} />
            <span>{activity.file?.name ?? 'Documento'} · o PDF é exibido aqui.</span>
          </div>
        )}
      </div>
      <div className={styles.viewerActions}>
        <CompleteButton completed={completed} onComplete={onComplete} />
      </div>
    </div>
  );
}

/**
 * Vídeo, Video Embed e Áudio · o mesmo player de episódio da Universidade. A
 * conclusão acontece quando a reprodução chega ao fim.
 */
export function MediaViewer({ course, activity, position, completed, onComplete, onNext, onOverlayChange }: ViewerProps) {
  const [playing, setPlaying] = useState(false);
  /* Abrir e fechar o player sempre passam por aqui · a casca precisa saber
     que existe uma camada por cima dela. */
  const showPlayer = (open: boolean) => {
    setPlaying(open);
    onOverlayChange?.(open);
  };
  const cover = course.cover?.url ?? '';
  const minutes = Math.round((parseDuration(activity.duration) ?? 0) / 60);
  /* A tela de conclusão do player lista "O que você aprendeu" · o tema do
     módulo é o resumo que o curso tem por atividade. */
  const theme = course.modules.find((module) => module.activities.some((item) => item.id === activity.id))?.theme ?? '';

  /* Objetos estáveis · o player reinicia quando o episódio muda de referência. */
  const episode = useMemo<Episode>(
    () => ({
      number: position,
      title: activity.title,
      duration: `${minutes}m`,
      description: '',
      thumbnail: cover,
      learningSummary: theme ? [theme] : [],
    }),
    [position, activity.title, minutes, cover, theme],
  );
  const content = useMemo<VideoContent>(
    () => ({
      id: course.id,
      title: courseTitleOrDefault(course),
      subtitle: '',
      thumbnail: cover,
      heroImage: cover,
      match: 0,
      year: new Date(course.createdAt).getFullYear(),
      seasons: course.modules.length,
      rating: 'L',
      tags: [],
      description: course.description,
      cast: [],
      genres: [],
      episodes: [episode],
      learningOutcomes: [],
      performanceStats: [],
    }),
    [course, cover, episode],
  );

  /* Vídeo com arquivo de verdade toca no player do curso · embed, áudio e
     upload de sessão seguem no player simulado da Universidade. */
  const videoUrl = activity.type === 'video' ? activity.file?.url : undefined;
  if (videoUrl) {
    return (
      <div className={styles.viewer}>
        <CourseVideoPlayer src={videoUrl} poster={cover || undefined} title={activity.title} lockSeek={activity.lockSeek} onEnded={onComplete} />
        <p className={styles.hint}>
          O vídeo precisa ser reproduzido até o fim para concluir{activity.lockSeek ? ' · o avanço está bloqueado.' : '.'}
        </p>
        {completed && (
          <div className={styles.viewerActions}>
            <CompleteButton completed onComplete={onComplete} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.viewer}>
      <AcademyMediaPreview
        posterSrc={cover || '/placeholder.svg'}
        posterAlt={activity.title}
        progress={completed ? 100 : 0}
        currentTime={completed ? activity.duration : '00:00:00'}
        totalTime={activity.duration}
        playLabel={activity.type === 'audio' ? 'Ouvir áudio' : 'Assistir vídeo'}
        onPlay={() => showPlayer(true)}
      />
      <p className={styles.hint}>
        {activity.type === 'audio' ? 'O áudio' : 'O vídeo'} precisa ser reproduzido até o fim para concluir
        {activity.lockSeek ? ' · o avanço está bloqueado.' : '.'}
      </p>
      {completed && (
        <div className={styles.viewerActions}>
          <CompleteButton completed onComplete={onComplete} />
        </div>
      )}
      {playing && (
        <VideoPlayerModal
          episode={episode}
          content={content}
          lockSeek={activity.lockSeek}
          onComplete={onComplete}
          onClose={() => showPlayer(false)}
          onNextEpisode={() => {
            showPlayer(false);
            onNext();
          }}
        />
      )}
    </div>
  );
}

/** Link externo · abrir o link conclui a atividade. */
export function LinkViewer({ activity, completed, onComplete }: ViewerProps) {
  const open = () => {
    if (activity.url) window.open(activity.url, '_blank', 'noopener,noreferrer');
    onComplete();
  };
  return (
    <div className={styles.viewer}>
      <button type="button" className={styles.linkCard} data-done={completed} onClick={open}>
        <span className={styles.linkIcon} aria-hidden="true">
          <Icon name="link-01" size={20} />
        </span>
        <span className={styles.linkText}>
          <span className={styles.linkTitle}>{activity.title}</span>
          <span className={styles.linkDomain}>
            {activity.domain || activity.url || 'Link externo'}
            {completed ? ' · já aberto' : ''}
          </span>
        </span>
        <Icon name="link-external-01" size={18} />
      </button>
      <p className={styles.hint}>O link abre em uma nova aba e a atividade é concluída ao acessar.</p>
    </div>
  );
}

/** Presencial · a presença é registrada pelo facilitador. */
export function PresentialViewer({ activity, completed, onComplete }: ViewerProps) {
  const required = activity.presential?.requiredAttendances ?? 1;
  return (
    <div className={styles.viewer}>
      <div className={styles.placeholder}>
        <Icon name="marker-pin-01" size={28} />
        <span>
          Atividade presencial · {required} {required === 1 ? 'presença exigida' : 'presenças exigidas'}. A presença é
          registrada pelo facilitador.
        </span>
      </div>
      {canSelfComplete(activity) && (
        <div className={styles.viewerActions}>
          <CompleteButton completed={completed} onComplete={onComplete} label="Concluir sem participar" />
        </div>
      )}
    </div>
  );
}
