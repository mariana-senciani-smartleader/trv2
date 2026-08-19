import { Button, Tooltip } from '@smartleader/ui';
import { ArrowDownUp, ArrowUpNarrowWide } from 'lucide-react';

interface OverviewSortToggleProps {
  /** true = ordenado do menor para o maior · false = ordem padrão do card. */
  asc: boolean;
  onToggle: () => void;
}

/**
 * Alterna a ordenação dos cards de barra da Overview (Status por time · Meta
 * consolidada) entre a ordem padrão do card e crescente por percentual.
 *
 * Só ícone · o header do card já carrega título e subtítulo, e o botão precisa
 * caber ao lado deles nos dois cards (o de times é estreito). O estado atual e a
 * ação vão no tooltip + `aria-label`, que também é o que o leitor de tela anuncia
 * (o `aria-pressed` diz se o crescente está ativo).
 */
export default function OverviewSortToggle({ asc, onToggle }: OverviewSortToggleProps) {
  const label = asc ? 'Voltar à ordem padrão' : 'Ordenar do menor para o maior';

  return (
    <Tooltip text={label} side="top">
      <Button
        variant="secondary"
        size="sm"
        iconOnly
        onClick={onToggle}
        aria-pressed={asc}
        aria-label={label}
      >
        {asc ? (
          <ArrowUpNarrowWide size={16} strokeWidth={2} />
        ) : (
          <ArrowDownUp size={16} strokeWidth={2} />
        )}
      </Button>
    </Tooltip>
  );
}
