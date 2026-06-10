/* ──────────────────────────────────────────────────────────────────────────
 * Assinatura digital · config admin (template estático)
 *
 * Esta é a CONFIG autorada uma vez no configurador admin · vive em
 * OnboardingItem.config e persiste em sl-smartboarding-v1. Não carrega
 * instância nenhuma (hash, evento, IP) · isso é runtime.ts (Fase 2+).
 *
 * Base legal: assinatura eletrônica não-qualificada (MP 2.200-2/2001 art. 10
 * §2°). Rubrica visual é cosmética · o valor probatório vem do conjunto
 * (quem assinou, o quê, quando/como).
 * ────────────────────────────────────────────────────────────────────────── */

/* Papel do signatário no envelope. */
export type SignatureRole =
  | 'propria'
  | 'representante-legal'
  | 'testemunha'
  | 'aprovador';

/* Métodos de autenticação no ato de assinar · multi-select de 1 a 3. */
export type AuthMethod = 'email' | 'sms' | 'cpf';

/* Documento exigido na assinatura · documentType livre alinha com
   DocumentItemConfig.documentType. `required` permite anexo opcional no
   futuro sem refactor. */
export interface SignatureDocumentSlot {
  id: string;
  label: string;
  documentType: string;
  required: boolean;
}

/* Signatário esperado · quando orderedSigning=true a posição no array é a
   ordem de assinatura. authMethods tem ao menos um método. */
export interface SignatureSignerSlot {
  id: string;
  role: SignatureRole;
  label: string;
  authMethods: AuthMethod[];
}

export interface SignatureItemConfig {
  kind: 'digital-signature';
  documents: SignatureDocumentSlot[];
  signers: SignatureSignerSlot[];
  /* Assinatura sequencial (true) vs paralela (false). */
  orderedSigning: boolean;
  /* Expiração do envelope em dias · undefined = sem expiração. */
  expiryDays?: number;
  /* Cláusula legal exibida no aceite (modelo Cláusula 18). */
  legalClause: string;
}
