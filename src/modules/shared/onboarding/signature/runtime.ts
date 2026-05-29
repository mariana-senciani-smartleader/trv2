/* ──────────────────────────────────────────────────────────────────────────
 * Assinatura digital · contratos runtime (conjunto probatório)
 *
 * Instâncias geradas POR colaborador no ato de assinar (Fase 2+). Carregam
 * hash, IP, user-agent e auditoria append-only. Mockáveis na Fase 1 · só
 * declaração, sem instanciação. Separado de config.ts de propósito · o
 * configurador admin nunca importa Envelope.
 * ────────────────────────────────────────────────────────────────────────── */
import type { AuthMethod, SignatureRole } from './config';

export type EnvelopeStatus =
  | 'rascunho'
  | 'aguardando-assinaturas'
  | 'concluido'
  | 'cancelado';

export type SignerStatus = 'pendente' | 'autenticado' | 'assinado' | 'recusado';

/* Versão do documento · 1 = original, 2 = com página de assinaturas. */
export interface DocumentoVersao {
  versao: number;
  hash: string; // SHA-256 hex (mock na Fase 1)
  criadoEmUtc: string; // ISO-8601 UTC
  motivo: string;
}

export interface Documento {
  id: string;
  nome: string;
  ordem: number;
  hashOriginal: string;
  hashFinal: string | null; // null até o envelope concluir
  versoes: DocumentoVersao[];
}

export interface Signatario {
  id: string;
  papel: SignatureRole;
  nome: string;
  cpfMascarado: string; // ex "***.456.789-**"
  email: string;
  telefone: string;
  metodosAutenticacao: AuthMethod[];
  status: SignerStatus;
  assinadoEmUtc: string | null;
  ipOrigem: string | null;
}

/* Append-only · nunca editar nem remover um evento já gravado. */
export interface EventoAuditoria {
  id: string;
  tipo: string; // ex "envelope.criado", "signatario.autenticado", "assinado"
  timestampUtc: string;
  ip: string;
  userAgent: string;
  payloadHash: string; // hash do estado do documento neste evento
}

export interface Envelope {
  id: string;
  envelopeHash: string; // SHA-256 composto · selado após a última assinatura
  status: EnvelopeStatus;
  criadoEmUtc: string;
  documentos: Documento[];
  signatarios: Signatario[];
  eventos: EventoAuditoria[];
}
