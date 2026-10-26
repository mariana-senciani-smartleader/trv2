import { Badge, Icon, Tooltip, type BadgeColor } from '@smartleader/ui';
import type { ConfidenceLevel, KrConfidence } from '../types';
import { confidenceOption } from '../logic/confidence';
import { formatDateBR, truncate } from '../logic/format';
import styles from '../styles/confidence.module.css';

/** Justificativa longa vira tooltip · corta pra não virar um parágrafo flutuante. */
const TOOLTIP_JUSTIFICATION_MAX = 160;

/** Escala verde → âmbar → vermelho, nas paletas do `Badge`. */
const LEVEL_COLOR: Record<ConfidenceLevel, BadgeColor> = {
  high: 'success',
  medium: 'warning',
  low: 'error',
};

interface ConfidencePillProps {
  confidence: KrConfidence;
  /** Quando presente, a pill vira botão · clicar reabre o modal de nível de
   *  confiança (editar ou remover). Sem isso, é só um selo de leitura. */
  onClick?: () => void;
  /** Espaçamento extra do contexto (ex.: meta row do KR). */
  className?: string;
}

/**
 * Selo de nível de confiança do KR · ícone + legenda, escala verde/âmbar/vermelho.
 * O tooltip carrega a justificativa e a assinatura (quem declarou e quando) · o selo
 * sozinho é o sinal rápido no card, o resto é sob demanda. Pra quem pode declarar,
 * ele é o atalho de edição: clicar reabre o modal (dentro do card, sem abrir o
 * detalhe · por isso o clique para de propagar pra linha).
 *
 * É o `Badge` do DS em `pill-color`, que é a mesma receita que a pill própria
 * desenhava à mão (fundo no tom 100, texto no `on-tint`, raio full) · a versão local
 * saiu em 26/10/2026. O componente continua existindo porque o que ele resolve não é
 * o desenho: é traduzir `KrConfidence` em cor, rótulo, ícone e tooltip assinado, e
 * isso aparece em três lugares que precisam ler igual.
 *
 * O clicável é um `<button>` POR FORA do Badge · o Badge é um `<span>`, e pendurar
 * `onClick` nele daria um alvo sem foco nem teclado. O botão não repinta nada do
 * pacote, só zera a própria moldura.
 */
export default function ConfidencePill({
  confidence,
  onClick,
  className = '',
}: ConfidencePillProps) {
  const { label, icon } = confidenceOption(confidence.level);
  const signature = `${confidence.declaredBy} · ${formatDateBR(confidence.declaredAt)}`;

  const badge = (
    <Badge
      size="sm"
      type="pill-color"
      color={LEVEL_COLOR[confidence.level]}
      icon="icon-leading"
      iconLeading={<Icon name={icon} size={11} strokeWidth={2.4} />}
    >
      {label}
    </Badge>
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
          className={`${styles.pillButton} ${className}`.trim()}
          aria-label={`${label} · alterar nível de confiança`}
          onClick={event => {
            // A pill vive dentro da linha do KR (que abre o detalhe no clique) e
            // dentro do modal de detalhe · em ambos, o clique é só dela.
            event.stopPropagation();
            onClick();
          }}
        >
          {badge}
        </button>
      ) : (
        <span className={className || undefined}>{badge}</span>
      )}
    </Tooltip>
  );
}
