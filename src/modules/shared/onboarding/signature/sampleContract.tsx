/* ──────────────────────────────────────────────────────────────────────────
 * Assinatura digital · gerador do PDF de amostra (frontend-first).
 *
 * Produz a blob URL do contrato de AMOSTRA (componente em SampleContractDoc)
 * pro viewer da etapa de leitura. NÃO é o documento real · não há arquivo até
 * a Fase 4. @react-pdf/renderer é pesado (~180kb) · este módulo só entra via
 * import() dinâmico no step, então fica num chunk lazy fora do bundle do
 * player (mesmo idioma do receiptGenerator).
 * ────────────────────────────────────────────────────────────────────────── */
import { pdf } from '@react-pdf/renderer';
import type { SignatureItemConfig } from './config';
import { SampleContractDoc } from './SampleContractDoc';

const DEFAULT_CLAUSE =
  'Declaro que li e concordo com o conteúdo do documento. Esta assinatura eletrônica tem validade jurídica nos termos do art. 10, §2° da MP 2.200-2/2001.';

/* Gera o PDF de amostra e devolve um blob URL pronto pro <iframe>. O caller
   é responsável por revogar a URL (URL.revokeObjectURL) ao desmontar. */
export async function generateSampleContractBlobUrl(
  config?: SignatureItemConfig,
): Promise<string> {
  const documents = config?.documents ?? [];
  const legalClause = config?.legalClause ?? DEFAULT_CLAUSE;

  const blob = await pdf(
    <SampleContractDoc documents={documents} legalClause={legalClause} />,
  ).toBlob();
  return URL.createObjectURL(blob);
}
