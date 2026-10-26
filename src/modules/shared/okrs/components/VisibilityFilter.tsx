import { MultiSelect } from '@smartleader/ui';
import { ListChecks } from 'lucide-react';

export interface VisibilityState {
  myOkrsOnly: boolean;
  showClosed: boolean;
  showDeleted: boolean;
}

interface VisibilityFilterProps {
  value: VisibilityState;
  onChange: (next: VisibilityState) => void;
}

/* Chaves do MultiSelect = campos do estado · a ordem é a de leitura do painel. */
const OPTIONS = [
  { value: 'myOkrsOnly', label: 'Meus OKRs' },
  { value: 'showClosed', label: 'Encerrados' },
  { value: 'showDeleted', label: 'Excluídos' },
] as const;

/**
 * Seletor "Visibilidade" da toolbar da árvore · o que aparece além do padrão.
 *
 * É o `MultiSelect` do DS. Foi um controle próprio até 25/10/2026, quando o
 * `MultiSelect` ganhou `selectAll` e `chipOverflow` e passou a cobrir o caso ·
 * o motivo do componente local (chip não-removível "Padrão" ao lado dos outros)
 * virou o `placeholder`, que é a leitura certa: "Padrão" não é uma escolha, é a
 * ausência de escolha.
 *
 * `chipOverflow="inline"` porque o controle vive numa toolbar de uma linha só ·
 * com `wrap`, marcar os três empurraria a barra pra baixo.
 */
export default function VisibilityFilter({ value, onChange }: VisibilityFilterProps) {
  const selecionados = OPTIONS.filter(o => value[o.value]).map(o => o.value);

  return (
    <MultiSelect
      options={OPTIONS.map(o => ({ value: o.value, label: o.label }))}
      value={selecionados}
      onChange={next =>
        onChange({
          myOkrsOnly: next.includes('myOkrsOnly'),
          showClosed: next.includes('showClosed'),
          showDeleted: next.includes('showDeleted'),
        })
      }
      placeholder="Padrão"
      selectAll
      chipOverflow="inline"
      iconLeading={<ListChecks size={16} strokeWidth={2} aria-hidden="true" />}
    />
  );
}
