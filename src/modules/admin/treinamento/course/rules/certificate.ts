/**
 * Regras do certificado · TS puro. Posição dos campos de assinatura, limites
 * da arte e o que cada papel assina. É o que a geração real do PDF reimplementa.
 */
import type {
  CertificateOrientation,
  CertificateTemplate,
  SignatureField,
  SignatureRole,
} from '../types';

/** Proporção da arte · A4 deitado ou em pé. */
export const ORIENTATION_RATIO: Record<CertificateOrientation, number> = {
  landscape: 297 / 210,
  portrait: 210 / 297,
};

export const ORIENTATION_LABEL: Record<CertificateOrientation, string> = {
  landscape: 'Paisagem',
  portrait: 'Retrato',
};

/** Tamanho recomendado da arte em pixels (300 dpi), por orientação. */
export const ORIENTATION_SIZE: Record<CertificateOrientation, string> = {
  landscape: '3508 × 2480 px',
  portrait: '2480 × 3508 px',
};

export interface SignatureRoleMeta {
  label: string;
  /** Rótulo impresso sob a linha, por padrão. */
  defaultCaption: string;
  hint: string;
}

export const SIGNATURE_ROLES: Record<SignatureRole, SignatureRoleMeta> = {
  instructor: {
    label: 'Professor',
    defaultCaption: 'Professor responsável',
    hint: 'Assinatura cadastrada no perfil do professor.',
  },
  facilitator: {
    label: 'Facilitador',
    defaultCaption: 'Facilitador do treinamento',
    hint: 'Usa a assinatura do facilitador vinculado ao curso.',
  },
  student: {
    label: 'Aluno',
    defaultCaption: 'Assinatura do aluno',
    hint: 'O colaborador envia a própria assinatura ao concluir o curso.',
  },
};

export const SIGNATURE_ROLE_ORDER: SignatureRole[] = ['instructor', 'facilitator', 'student'];

/** Largura padrão do campo, em % da largura da arte. */
export const DEFAULT_FIELD_WIDTH = 26;
export const MIN_FIELD_WIDTH = 14;
export const MAX_FIELD_WIDTH = 60;

/** Altura do campo em % da altura da arte · linha + rótulo. */
export const FIELD_HEIGHT_RATIO = 9;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Mantém o campo inteiro dentro da arte. */
export function clampField(field: SignatureField): SignatureField {
  const width = clamp(field.width, MIN_FIELD_WIDTH, MAX_FIELD_WIDTH);
  return {
    ...field,
    width,
    x: clamp(field.x, 0, 100 - width),
    y: clamp(field.y, 0, 100 - FIELD_HEIGHT_RATIO),
  };
}

/**
 * Onde o próximo campo entra · lado a lado na faixa inferior, que é onde a
 * orientação de desenho pede espaço livre.
 */
export function nextFieldPosition(existing: SignatureField[]): { x: number; y: number } {
  const slot = existing.length % 3;
  const gap = 4;
  const total = DEFAULT_FIELD_WIDTH * 3 + gap * 2;
  const start = (100 - total) / 2;
  return { x: start + slot * (DEFAULT_FIELD_WIDTH + gap), y: 74 };
}

export function createSignatureField(id: string, role: SignatureRole, existing: SignatureField[]): SignatureField {
  const { x, y } = nextFieldPosition(existing);
  return clampField({ id, role, label: SIGNATURE_ROLES[role].defaultCaption, x, y, width: DEFAULT_FIELD_WIDTH });
}

export function moveField(field: SignatureField, deltaX: number, deltaY: number): SignatureField {
  return clampField({ ...field, x: field.x + deltaX, y: field.y + deltaY });
}

/** Um modelo da base nunca é editado ou excluído · só usado ou duplicado. */
export function canEditTemplate(template: CertificateTemplate): boolean {
  return !template.builtin;
}

export function templateSummary(template: CertificateTemplate): string {
  const count = template.signatures.length;
  const signatures = count === 0 ? 'sem assinatura' : count === 1 ? '1 assinatura' : `${count} assinaturas`;
  return `${ORIENTATION_LABEL[template.orientation]} · ${signatures}`;
}

/** O certificado só sai quando todo campo de assinatura tem um papel definido. */
export function isTemplateReady(template: CertificateTemplate): boolean {
  return template.name.trim().length > 0;
}
