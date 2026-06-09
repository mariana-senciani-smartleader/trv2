import { useMemo, useState } from 'react';
import { RotateCcw, ListChecks } from 'lucide-react';
import { Button } from '@smartleader/ui';
import { useMetas } from '../../../../hooks/useMetas';
import MetasMultiSelect, { type MultiSelectOption } from './MetasMultiSelect';
import styles from '../styles/settings.module.css';

interface SettingsHiddenCyclesSectionProps {
  isV5: boolean;
  /** Dispara o toast de sucesso da reabilitação no tab pai. */
  onRestored?: (count: number) => void;
}

/**
 * Reverte o "remover do dropdown" · multi-select com os ciclos escondidos do
 * seletor da tela de OKR (via X) pra o Admin escolher quais reabilitar de uma
 * vez. Ciclos soft-deleted não entram aqui (esses não voltam pelo seletor). A
 * aba de Configurações já é exclusiva do Admin.
 */
export default function SettingsHiddenCyclesSection({
  isV5,
  onRestored,
}: SettingsHiddenCyclesSectionProps) {
  const { cycles, hiddenDropdownCycleIds, deletedCycleIds, restoreCycleToDropdown } = useMetas();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const hiddenOptions: MultiSelectOption[] = useMemo(
    () =>
      cycles
        .filter(c => hiddenDropdownCycleIds.has(c.id) && !deletedCycleIds.has(c.id))
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .map(c => ({ value: c.id, label: c.name })),
    [cycles, hiddenDropdownCycleIds, deletedCycleIds],
  );

  const handleRestore = () => {
    selectedIds.forEach(id => restoreCycleToDropdown(id));
    onRestored?.(selectedIds.length);
    setSelectedIds([]);
  };

  return (
    <section className={isV5 ? styles.sectionRowV5Stack : styles.sectionCard}>
      <div className={styles.masterText}>
        <h3 className={styles.masterTitle}>Ciclos ocultos do seletor</h3>
        <p className={styles.masterHint}>
          Ciclos removidos do dropdown de seleção da tela de OKR. Escolha um ou mais para
          reabilitar · eles voltam a aparecer no seletor e nenhum dado é alterado.
        </p>
      </div>

      <div className={styles.hiddenControls}>
        <MetasMultiSelect
          id="hidden-cycles-multiselect"
          options={hiddenOptions}
          value={selectedIds}
          onChange={setSelectedIds}
          iconLeading={<ListChecks size={16} strokeWidth={2} />}
          placeholder="Selecione um ou mais"
          emptyMessage="Nenhum ciclo oculto no seletor"
        />
        <Button
          variant="primary"
          size="md"
          iconLeading={<RotateCcw size={16} strokeWidth={2} />}
          disabled={selectedIds.length === 0}
          onClick={handleRestore}
        >
          Reabilitar
        </Button>
      </div>
    </section>
  );
}
