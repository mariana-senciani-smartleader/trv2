import { Tooltip } from '@smartleader/ui';
import type { KrConfidence } from '../types';
import { confidenceOption } from '../logic/confidence';
import { formatDateBR, truncate } from '../logic/format';
import styles from '../styles/confidence.module.css';

/** Justificativa longa vira tooltip · corta pra não virar um parágrafo flutuante. */
const TOOLTIP_JUSTIFICATION_MAX = 160;

interface ConfidencePillProps {
  confidence: KrConfidence;
  /** Quando presente, a pill vira botão · clicar reabre o modal de nível de
   *  confiança (editar ou remover). Sem isso, é só um selo de leitura. */
  onClick?: () => void;
  /** Espaçamento extra do contexto (ex.: meta row do KR). */
  className?: string;
}

const LEVEL_CLASS = {
  high: styles.high,
  medium: styles.medium,
  low: styles.low,
} as const;

/**
 * Pill de nível de confiança do KR · ícone + legenda, escala verde/âmbar/vermelho.
 * O tooltip carrega a justificativa e a assinatura (quem declarou e quando) · a pill
 * sozinha é o sinal rápido no card, o resto é sob demanda. Pra quem pode declarar,
 * ela é o atalho de edição: clicar reabre o modal (dentro do card, sem abrir o
 * detalhe · por isso o clique para de propagar pra linha).
 */
export default function ConfidencePill({
  confidence,
  onClick,
  className = '',
}: ConfidencePillProps) {
  const { label, Icon } = confidenceOption(confidence.level);
  const signature = `${confidence.declaredBy} · ${formatDateBR(confidence.declaredAt)}`;
  const pillClass = `${styles.confidencePill} ${LEVEL_CLASS[confidence.level]} ${
    onClick ? styles.confidencePillAction : ''
  } ${className}`
    .replace(/\s+/g, ' ')
    .trim();
  const content = (
    <>
      <Icon size={11} strokeWidth={2.4} aria-hidden="true" />
      {label}
    </>
  );

  return (
    <Tooltip
      text={onClick ? `${label} · clique para alterar` : label}
      // O Tooltip do DS usa `white-space: normal` · `\n` colapsa em espaço, então
      // o separador tem que ser explícito.
      supportingText={
        confidence.justification
          ? `${truncate(confidence.justification, TOOLTIP_JUSTIFICATION_MAX)} · ${signature}`
          : signature
      }
      side="top"
    >
      {onClick ? (
        <button
          type="button"
          className={pillClass}
          aria-label={`${label} · alterar nível de confiança`}
          onClick={event => {
            // A pill vive dentro da linha do KR (que abre o detalhe no clique) e
            // dentro do modal de detalhe · em ambos, o clique é só dela.
            event.stopPropagation();
            onClick();
          }}
        >
          {content}
        </button>
      ) : (
        <span className={pillClass}>{content}</span>
      )}
    </Tooltip>
  );
}
