import { Icon } from '@smartleader/ui';
import type { ReactNode } from 'react';

interface UnitAddons {
  iconLeading?: ReactNode;
  prefix?: ReactNode;
  suffix?: ReactNode;
}

/** Unidades monetárias · entram como prefixo (modelo "Valor" do NutBook). */
const CURRENCY_UNITS = new Set(['R$', 'U$']);

/**
 * Addons do input de valor conforme a unidade de medida escolhida no KR,
 * seguindo os modelos do catálogo de Input do NutBook:
 *   - moeda (R$, U$) → prefixo, sem ícone (modelo "Valor")
 *   - percentual (%) → sufixo, sem ícone (modelo "Desconto")
 *   - contagem/medida → ícone `#` leading + a unidade como sufixo (modelo "Quantidade")
 */
export function unitInputAddons(unit: string): UnitAddons {
  if (CURRENCY_UNITS.has(unit)) return { prefix: unit };
  if (unit === '%') return { suffix: '%' };
  return { iconLeading: <Icon name="hash-01" size={16} />, suffix: unit || undefined };
}
