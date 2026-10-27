import type {
  ContractType,
  ItemConfig,
  ItemGroup,
  ItemKind,
  OnboardingStepKind,
  PersonalFieldsItemConfig,
  SignatureItemConfig,
} from '../../shared/onboarding/types';
import type { IconName } from '@smartleader/ui';
import {
  PERSONAL_FIELD_IDS,
  PERSONAL_FIELD_LABELS,
} from '../../shared/onboarding/personalFields';
import { DEFAULT_DOCUMENT_SLOTS } from '../../shared/onboarding/documentSlots';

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
  'personal-fields': 'admissao',
  'custom-fields': 'admissao',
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
  'personal-fields': 'user-circle',
  'custom-fields': 'user-plus-01',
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
  'personal-fields': 'Campos pessoais',
  'custom-fields': 'Campos personalizados',
};

/* Campos pessoais · fonte única vive em shared/onboarding/personalFields.ts
   (domínio · admin importa de shared, nunca o contrário). Re-export mantém
   os consumidores admin (PersonalFieldsConfigEditor) sem mudança de import. */
export { PERSONAL_FIELD_LABELS, PERSONAL_FIELD_IDS };

/* Labels canônicas dos tipos de vínculo · padrão BR de RH. Ordem do array =
   ordem de exibição nas sugestões do ProcessEditorModal. */
export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  clt: 'CLT',
  pj: 'PJ',
  estagiario: 'Estagiário',
  'jovem-aprendiz': 'Jovem aprendiz',
  temporario: 'Temporário',
  trainee: 'Trainee',
  autonomo: 'Autônomo · RPA',
  terceirizado: 'Terceirizado',
  socio: 'Sócio',
};

export const CONTRACT_TYPE_IDS = Object.keys(CONTRACT_TYPE_LABELS) as ContractType[];

/* Type guard pros tipos canônicos · usado nas bordas onde string vira
   ContractType (ex filter de onChange do MultiSelect, que devolve string[]). */
const CONTRACT_TYPE_SET: ReadonlySet<string> = new Set(CONTRACT_TYPE_IDS);
export function isContractType(value: string): value is ContractType {
  return CONTRACT_TYPE_SET.has(value);
}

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
  { kind: 'personal-fields', group: 'admissao-digital' },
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
function genSlotId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/* Seed de config de assinatura · usado pelo editor de PROCESSO ao configurar
   pela 1ª vez o envelope daquele público. Não vive no item (o item é só o
   tipo) · cada processo guarda seu próprio config em itemConfigs[itemId]. */
export function seedSignatureConfig(): SignatureItemConfig {
  return {
    kind: 'digital-signature',
    documents: [
      {
        id: genSlotId('doc'),
        label: 'Contrato de trabalho',
        documentType: 'contrato',
        required: true,
      },
    ],
    signers: [
      {
        id: genSlotId('sig'),
        role: 'propria',
        label: 'Colaborador',
        authMethods: ['email'],
      },
    ],
    orderedSigning: true,
    expiryDays: 7,
    legalClause:
      'Declaro que li e concordo com o conteúdo do documento. Esta assinatura eletrônica tem validade jurídica nos termos do art. 10, §2° da MP 2.200-2/2001.',
  };
}

export function defaultConfigFor(kind: ItemKind): ItemConfig | undefined {
  if (kind === 'document-upload') {
    /* Nasce com os 3 documentos padrão · admin ajusta/remove. */
    return {
      kind: 'document-upload',
      slots: DEFAULT_DOCUMENT_SLOTS.map((s) => ({ ...s })),
    };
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
  if (kind === 'personal-fields') {
    const config: PersonalFieldsItemConfig = {
      kind: 'personal-fields',
      fields: PERSONAL_FIELD_IDS.map((id) => ({ id, enabled: true })),
      instruction: '',
    };
    return config;
  }
  return undefined;
}

/* Kinds onde faz sentido oferecer um vídeo no editor admin · hoje só
   media-acknowledge (Palavra do CEO, Missão/Visão, Wrap-up). Os demais
   kinds não consomem mediaUrl no player, então o campo é escondido. */
const MEDIA_KINDS: ReadonlySet<string> = new Set(['media-acknowledge']);
export function kindUsesMedia(kind: string): boolean {
  return MEDIA_KINDS.has(kind);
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
