import type { IconName } from '@smartleader/ui';
import type { ActivityType } from './types';

/** Ícone de cada tipo de atividade · usado no editor e no player do colaborador. */
export const ACTIVITY_ICON: Record<ActivityType, IconName> = {
  scorm: 'package',
  pdf: 'file-06',
  video: 'video-recorder',
  embed: 'youtube',
  link: 'link-01',
  quiz: 'check-done-01',
  presential: 'marker-pin-01',
  audio: 'headphones-01',
};
