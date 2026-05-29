import type { DocumentSlot } from './types';

/* ──────────────────────────────────────────────────────────────────────────
 * Documentos da admissão · fonte única dos slots default + tipos aceitos.
 *
 * Consumida pelo renderer do player (steps/documents.tsx) E pelo editor admin
 * (DocumentConfigEditor, via re-export ou import direto). Mora em shared/
 * porque é dado do domínio · admin importa de shared, nunca o contrário.
 * ────────────────────────────────────────────────────────────────────────── */

/* Tipos de documento aceitos · value casa com DocumentSlot.documentType.
   Label é o texto exibido no select do editor. */
export const DOCUMENT_TYPE_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: '', label: '— qualquer documento —' },
  { value: 'CPF', label: 'CPF' },
  { value: 'RG', label: 'RG · documento de identidade' },
  { value: 'CNH', label: 'CNH · carteira de habilitação' },
  { value: 'comprovante-residencia', label: 'Comprovante de residência' },
  { value: 'titulo-eleitor', label: 'Título de eleitor' },
  { value: 'carteira-trabalho', label: 'Carteira de trabalho' },
  { value: 'pis', label: 'PIS / PASEP / NIS' },
  { value: 'foto', label: 'Foto de identificação' },
  { value: 'outro', label: 'Outro · descrever na descrição' },
];

/* Slots default do passo "Documentos da admissão" · usados quando o item não
   tem slots configurados (item oficial recém-seedado, ou admin ainda não
   customizou). Espelham os 3 documentos que o step hardcodava antes. */
export const DEFAULT_DOCUMENT_SLOTS: ReadonlyArray<DocumentSlot> = [
  {
    id: 'rg-cpf',
    label: 'Identidade (RG ou CNH)',
    description: 'PDF ou imagem · frente e verso',
    documentType: 'RG',
    required: true,
  },
  {
    id: 'address-proof',
    label: 'Comprovante de residência',
    description: 'Conta de luz, água ou internet · até 90 dias',
    documentType: 'comprovante-residencia',
    required: true,
  },
  {
    id: 'work-card',
    label: 'Carteira de trabalho digital',
    description: 'PDF gerado no app gov.br',
    documentType: 'carteira-trabalho',
    required: true,
  },
];

export function genDocumentSlotId(): string {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
