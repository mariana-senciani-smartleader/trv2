import { Icon, Tooltip } from '@smartleader/ui';
import { ChartNoAxesColumnIncreasing } from 'lucide-react';
import styles from '../styles/surplus.module.css';

type SurplusVariant = 'source' | 'contains';

interface SurplusBadgeProps {
  /* 'source' · o KR que estourou a meta · a origem, mérito do colaborador (Award).
     'contains' · ancestral (KR de origem / OKR de Time / OKR de Org) que carrega um
     superávit mais embaixo na árvore (barras ascendentes · "tem destaque aqui dentro"). */
  variant: SurplusVariant;
  /* Espaçamento extra do contexto (ex.: meta row do KR). */
  className?: string;
}

const ICON_SIZE = 11;
const ICON_STROKE = 2.4;

/* Único ponto de troca de ícone/label/tooltip · muda aqui e reflete em todos os cards.

   O ícone vem como função e não como componente porque as duas variantes têm origens
   diferentes: 'source' usa o `Icon` do DS e 'contains' segue no `lucide-react`, porque
   as barras ascendentes sem eixo não têm nome canônico no DS (o mais perto é
   `bar-chart-*`, que desenha os eixos, e `trend-up-01`, que é uma seta). Ver
   `.sml-ui-pending/`. */
const VARIANTS = {
  source: {
    renderIcon: () => <Icon name="award-01" size={ICON_SIZE} strokeWidth={ICON_STROKE} />,
    label: 'Superávit',
    tooltip: 'KR com Superávit',
  },
  contains: {
    renderIcon: () => (
      <ChartNoAxesColumnIncreasing
        size={ICON_SIZE}
        strokeWidth={ICON_STROKE}
        aria-hidden="true"
      />
    ),
    label: 'Contém superávit',
    tooltip: 'Contém KR com Superávit',
  },
} as const;

/**
 * Marcador de Superávit · resultado acima da meta. Dois níveis, mesma linguagem visual:
 * a folha onde o resultado nasceu ganha o selo de mérito (Award · "Superávit"); os
 * ancestrais sinalizam que carregam esse destaque ("Contém superávit"), propagando até
 * o OKR de Org pra dar visibilidade à alta gestão sem afirmar que o nó em si bateu a meta.
 */
export default function SurplusBadge({ variant, className = '' }: SurplusBadgeProps) {
  const { renderIcon, label, tooltip } = VARIANTS[variant];
  return (
    <Tooltip text={tooltip} side="top">
      <span className={`${styles.surplusBadge} ${className}`.trim()}>
        {renderIcon()}
        {label}
      </span>
    </Tooltip>
  );
}
