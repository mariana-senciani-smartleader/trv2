import { Tooltip } from '@smartleader/ui';
import { Award, ChartNoAxesColumnIncreasing } from 'lucide-react';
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

// Único ponto de troca de ícone/label/tooltip · muda aqui e reflete em todos os cards.
const VARIANTS = {
  source: { Icon: Award, label: 'Superávit', tooltip: 'KR com Superávit' },
  contains: {
    Icon: ChartNoAxesColumnIncreasing,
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
  const { Icon, label, tooltip } = VARIANTS[variant];
  return (
    <Tooltip text={tooltip} side="top">
      <span className={`${styles.surplusBadge} ${className}`.trim()}>
        <Icon size={11} strokeWidth={2.4} aria-hidden="true" />
        {label}
      </span>
    </Tooltip>
  );
}
