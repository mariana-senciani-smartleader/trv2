/**
 * Regras de evidência do check-in (card 86ahbgzhv · alinhamento técnico 13/07/2026).
 * Evidência é prova pontual do resultado (print, PDF, planilha, contrato, vídeo curto).
 * O controle é o TAMANHO: com teto baixo, o vídeo é necessariamente curto e o "dump"
 * (que já causou vazamento) fica limitado · a lista de tipos dava falsa segurança
 * (o vazamento foi via tipos "permitidos"). Número de refinamento · muda aqui.
 */

export const EVIDENCE_MAX_MB = 20;
export const EVIDENCE_MAX_BYTES = EVIDENCE_MAX_MB * 1024 * 1024;

export const EVIDENCE_HINT = `Anexe arquivos que comprovem a atualização · até ${EVIDENCE_MAX_MB} MB.`;

export type EvidenceRejectReason = 'size';

/** Valida um arquivo de evidência. Retorna o motivo da rejeição, ou `null` se ok. */
export function rejectEvidenceReason(file: File): EvidenceRejectReason | null {
  if (file.size > EVIDENCE_MAX_BYTES) return 'size';
  return null;
}

export function evidenceRejectMessage(reason: EvidenceRejectReason): string {
  return reason === 'size' ? `Arquivo excede ${EVIDENCE_MAX_MB} MB` : '';
}
