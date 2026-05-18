import type {
  ItemConfig,
  ItemGroup,
  ItemKind,
  OnboardingStepKind,
} from '../../shared/onboarding/types';
import type { IconName } from '@smartleader/ui';

/* Categorias visuais · reforçam a natureza dual do módulo
   (onboarding cultural + admissão digital). Cada step herda uma categoria
   do seu `kind`. */
export type StepTheme =
  | 'cultural'
  | 'admissao'
  | 'compliance'
  | 'assessment'
  | 'it'
  | 'fechamento';

export const THEME_BY_KIND: Record<string, StepTheme> = {
  'data-form': 'cultural',
  'media-acknowledge': 'cultural',
  'team-roster': 'cultural',
  'document-upload': 'admissao',
  'digital-signature': 'admissao',
  'terms-acknowledge': 'compliance',
  'psychosocial-survey': 'compliance',
  'likert-assessment': 'assessment',
  'scenario-quiz': 'assessment',
  'access-info': 'it',
  checklist: 'cultural',
  training: 'assessment',
};

export const THEME_LABELS: Record<StepTheme, string> = {
  cultural: 'Cultural',
  admissao: 'Admissão',
  compliance: 'Compliance',
  assessment: 'Assessment',
  it: 'Acessos',
  fechamento: 'Fechamento',
};

/* Cores alinhadas à paleta cósmica do player (violet primário · magenta ·
   coral · laranja) + 2 acentos pra differenciar Assessment e IT sem
   competir com a identidade. */
export const THEME_COLORS: Record<StepTheme, string> = {
  cultural: '#a855f7',
  admissao: '#ec4899',
  compliance: '#f97316',
  assessment: '#06b6d4',
  it: '#4f46e5',
  fechamento: '#7c3aed',
};

/* Ícones DS por kind · todos com variant="duo" no consumo · alinha com
   o brand mark (heart-hand) e os ícones já usados no player. */
export const ICON_BY_KIND: Record<string, IconName> = {
  'data-form': 'edit-03',
  'document-upload': 'upload-cloud-02',
  'digital-signature': 'pen-tool-01',
  'terms-acknowledge': 'check-square',
  'media-acknowledge': 'play-circle',
  'team-roster': 'users-03',
  'access-info': 'key-01',
  'likert-assessment': 'bar-chart-square-02',
  'scenario-quiz': 'message-question-circle',
  'psychosocial-survey': 'heart',
  checklist: 'list',
  training: 'graduation-hat-02',
};

export const KIND_LABELS: Record<string, string> = {
  'data-form': 'Coleta de dados',
  'document-upload': 'Upload de documento',
  'digital-signature': 'Assinatura digital',
  'terms-acknowledge': 'Aceite de termos',
  'media-acknowledge': 'Mídia · acknowledge',
  'team-roster': 'Grade do time',
  'access-info': 'Informações de acesso',
  'likert-assessment': 'Assessment Likert',
  'scenario-quiz': 'Quiz por cenários',
  'psychosocial-survey': 'Pulso psicossocial',
  checklist: 'Checklist',
  training: 'Treinamento',
};

/* Kinds disponíveis no picker do modal "novo item". Ordem segue afinidade
   com os grupos (admissão digital primeiro, depois onboarding cultural,
   depois assessments). */
export const KIND_OPTIONS: ReadonlyArray<{ kind: ItemKind; group: ItemGroup }> = [
  { kind: 'document-upload', group: 'admissao-digital' },
  { kind: 'digital-signature', group: 'admissao-digital' },
  { kind: 'terms-acknowledge', group: 'admissao-digital' },
  { kind: 'data-form', group: 'onboarding' },
  { kind: 'media-acknowledge', group: 'onboarding' },
  { kind: 'team-roster', group: 'onboarding' },
  { kind: 'access-info', group: 'onboarding' },
  { kind: 'checklist', group: 'onboarding' },
  { kind: 'training', group: 'onboarding' },
  { kind: 'likert-assessment', group: 'onboarding' },
  { kind: 'scenario-quiz', group: 'onboarding' },
  { kind: 'psychosocial-survey', group: 'onboarding' },
];

export const GROUP_LABELS: Record<ItemGroup, string> = {
  'admissao-digital': 'Admissão Digital',
  onboarding: 'Onboarding',
};

export function themeOf(kind: OnboardingStepKind): StepTheme {
  return THEME_BY_KIND[kind] ?? 'cultural';
}

export function iconOf(kind: OnboardingStepKind): IconName {
  return (ICON_BY_KIND[kind] ?? 'asterisk-01') as IconName;
}

export function kindLabelOf(kind: OnboardingStepKind): string {
  return KIND_LABELS[kind] ?? kind;
}

/* Config default por kind · pré-preenchido ao criar item novo.
   Pra documentos · documentType vazio (admin escolhe). Pra checklist /
   training · 3 entries de exemplo pra admin substituir. Outros kinds ·
   sem config (depende só de title/body/mediaUrl). */
export function defaultConfigFor(kind: ItemKind): ItemConfig | undefined {
  if (kind === 'document-upload') {
    return { kind: 'document-upload', documentType: '' };
  }
  if (kind === 'checklist') {
    return {
      kind: 'checklist',
      items: [
        { id: `i-${Date.now()}-1`, label: 'Primeiro item' },
        { id: `i-${Date.now()}-2`, label: 'Segundo item' },
        { id: `i-${Date.now()}-3`, label: 'Terceiro item' },
      ],
    };
  }
  if (kind === 'training') {
    return {
      kind: 'training',
      trainings: [
        { id: `t-${Date.now()}-1`, title: 'Treinamento 1', durationMin: 15 },
        { id: `t-${Date.now()}-2`, title: 'Treinamento 2', durationMin: 20 },
      ],
    };
  }
  return undefined;
}

/* Limites de validação na edição inline. */
export const TITLE_MAX_CHARS = 80;
export const BODY_MAX_CHARS = 800;
export const NAME_MAX_CHARS = 60;
export const MEDIA_URL_REGEX = /^https?:\/\/.+/i;

export function isMediaUrlValid(value: string): boolean {
  if (value.trim() === '') return true;
  return MEDIA_URL_REGEX.test(value.trim());
}
