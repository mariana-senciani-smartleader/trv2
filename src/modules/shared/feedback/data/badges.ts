import { useSyncExternalStore } from 'react';
import type { ProfileRole } from '../../../../contexts/ProfileContext';

/**
 * Emblemas do Feedback · réplica do drawer "Emblemas" do Smartleader atual, com a
 * proposta de restringir um emblema da empresa aos Administradores.
 *
 * Os dados vivem num store de módulo (não em Context) pra sobreviver à troca de
 * perfil: o admin cria o emblema restrito e, trocando pra líder ou colaborador,
 * dá pra conferir que ele some do seletor ao oferecer feedback.
 */

/** Tons da arte do emblema · cada um mapeia pra uma escala de cor do DS. */
export type BadgeTone = 'brand' | 'success' | 'warning' | 'error' | 'gray';

/** Artes disponíveis em "Escolher emblema" · ícone Lucide sobre um círculo colorido. */
export type BadgeArtwork =
  | 'rocket'
  | 'target'
  | 'users'
  | 'trophy'
  | 'star'
  | 'heart'
  | 'lightbulb'
  | 'shield'
  | 'zap'
  | 'crown'
  | 'medal'
  | 'gift';

export const BADGE_ARTWORKS: readonly BadgeArtwork[] = [
  'rocket',
  'target',
  'users',
  'trophy',
  'star',
  'heart',
  'lightbulb',
  'shield',
  'zap',
  'crown',
  'medal',
  'gift',
];

export const BADGE_ARTWORK_TONES: Record<BadgeArtwork, BadgeTone> = {
  rocket: 'brand',
  target: 'error',
  users: 'brand',
  trophy: 'warning',
  star: 'warning',
  heart: 'error',
  lightbulb: 'warning',
  shield: 'gray',
  zap: 'success',
  crown: 'warning',
  medal: 'success',
  gift: 'error',
};

/** Aba do drawer · emblemas criados pela empresa ou o catálogo padrão da Smartleader. */
export type BadgeSource = 'company' | 'smartleader';

export interface Badge {
  id: string;
  name: string;
  description: string;
  artwork: BadgeArtwork;
  /** Imagem enviada em "Escolher emblema" · quando existe, substitui a arte. */
  imageUrl?: string;
  points: number;
  source: BadgeSource;
  /** Só Administradores veem e concedem o emblema. */
  adminOnly: boolean;
}

export type BadgeDraft = Omit<Badge, 'id' | 'source'>;

export const DEFAULT_BADGE_POINTS = 10;

const SEED: Badge[] = [
  {
    id: 'b-never-giving-up',
    name: 'Never giving up',
    description: 'Para quem persiste diante de obstáculos até entregar o resultado.',
    artwork: 'medal',
    points: 10,
    source: 'company',
    adminOnly: false,
  },
  {
    id: 'b-looking-after-people',
    name: 'Looking after people',
    description: 'Reconhece quem cuida do time e apoia os colegas no dia a dia.',
    artwork: 'users',
    points: 10,
    source: 'company',
    adminOnly: false,
  },
  {
    id: 'b-ninja',
    name: 'Ninja',
    description: 'Para quem resolve problemas difíceis com agilidade e discrição.',
    artwork: 'zap',
    points: 15,
    source: 'company',
    adminOnly: false,
  },
  {
    id: 'b-destaque-trimestre',
    name: 'Destaque do trimestre',
    description: 'Concedido pela gestão de pessoas ao destaque de cada trimestre.',
    artwork: 'crown',
    points: 50,
    source: 'company',
    adminOnly: true,
  },
  {
    id: 'b-trabajo-en-equipo',
    name: 'Trabajo en equipo',
    description: 'Para quem colabora entre áreas e soma esforços com o time.',
    artwork: 'gift',
    points: 10,
    source: 'company',
    adminOnly: false,
  },
  {
    id: 'b-master',
    name: 'Master',
    description: 'Domínio técnico reconhecido pelos colegas.',
    artwork: 'shield',
    points: 20,
    source: 'company',
    adminOnly: false,
  },
  {
    id: 'sl-de-olho-no-futuro',
    name: 'De olho no futuro',
    description: 'Para metas e iniciativas que preparam a empresa para o futuro.',
    artwork: 'rocket',
    points: 10,
    source: 'smartleader',
    adminOnly: false,
  },
  {
    id: 'sl-foco-no-resultado',
    name: 'Foco no resultado',
    description: 'Para quem mantém a atenção no que gera resultado.',
    artwork: 'target',
    points: 10,
    source: 'smartleader',
    adminOnly: false,
  },
  {
    id: 'sl-boa-ideia',
    name: 'Boa ideia',
    description: 'Para quem propõe soluções criativas.',
    artwork: 'lightbulb',
    points: 10,
    source: 'smartleader',
    adminOnly: false,
  },
  {
    id: 'sl-campeao',
    name: 'Campeão',
    description: 'Para conquistas de destaque.',
    artwork: 'trophy',
    points: 10,
    source: 'smartleader',
    adminOnly: false,
  },
];

let badges: Badge[] = SEED;
const listeners = new Set<() => void>();

function emit(next: Badge[]) {
  badges = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBadges(): Badge[] {
  return useSyncExternalStore(subscribe, () => badges);
}

let sequence = 0;

export function createBadge(draft: BadgeDraft): Badge {
  sequence += 1;
  const badge: Badge = { ...draft, id: `b-new-${sequence}`, source: 'company' };
  emit([...badges, badge]);
  return badge;
}

export function updateBadge(id: string, draft: BadgeDraft) {
  emit(badges.map((badge) => (badge.id === id ? { ...badge, ...draft } : badge)));
}

export function deleteBadge(id: string) {
  emit(badges.filter((badge) => badge.id !== id));
}

/** Regra da restrição · emblema restrito só aparece e só é concedido por Administrador. */
export function canUseBadge(badge: Badge, profile: ProfileRole): boolean {
  return !badge.adminOnly || profile === 'admin' || profile === 'superadmin';
}

export function badgesForProfile(list: readonly Badge[], profile: ProfileRole): Badge[] {
  return list.filter((badge) => canUseBadge(badge, profile));
}
