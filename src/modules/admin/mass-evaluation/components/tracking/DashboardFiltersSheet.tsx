import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, MultiSelect, Sheet } from '@smartleader/ui';

import { EMPLOYEES, findEmployee } from '../../data/employees';
import { optionsFor } from '../../rules/automation';
import { evaluatorIds } from '../../rules/metrics';
import { emptyDashboardFilters, type DashboardFilterKey, type DashboardFilters } from '../../rules/tracking';
import type { MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';

const FILTER_FIELDS: { key: DashboardFilterKey; label: string }[] = [
  { key: 'jobRole', label: 'Cargos' },
  { key: 'department', label: 'Áreas' },
  { key: 'unit', label: 'Unidades' },
  { key: 'regional', label: 'Regionais' },
  { key: 'board', label: 'Diretorias' },
  { key: 'jobLevel', label: 'Níveis de Cargo' },
  { key: 'leaders', label: 'Líderes' },
  { key: 'evaluators', label: 'Avaliadores' },
];

interface DashboardFiltersSheetProps {
  evaluation: MassEvaluation;
  /** Filtros aplicados · o rascunho nasce deles a cada abertura. */
  applied: DashboardFilters;
  onApply: (filters: DashboardFilters) => void;
  onClose: () => void;
}

/* Filtros do dashboard da Massa (`BulkEvaluationDashboardTab`) · montado só
   aberto, então o rascunho recomeça do aplicado. Células e Turnos da produção
   não existem no quadro mock. */
export function DashboardFiltersSheet({ evaluation, applied, onApply, onClose }: DashboardFiltersSheetProps) {
  const [draft, setDraft] = useState<DashboardFilters>(applied);

  const optionsOf = (key: DashboardFilterKey) => {
    if (key === 'leaders') {
      const leaderIds = new Set(EMPLOYEES.map((e) => e.leaderId).filter((id): id is string => id !== null));
      return EMPLOYEES.filter((e) => leaderIds.has(e.id)).map((e) => ({ value: e.id, label: e.name }));
    }
    if (key === 'evaluators') {
      return evaluatorIds(evaluation)
        .map((id) => findEmployee(id))
        .filter((e) => e !== undefined)
        .map((e) => ({ value: e.id, label: e.name }));
    }
    return optionsFor(EMPLOYEES, key).map((v) => ({ value: v, label: v }));
  };

  return (
    <Sheet
      open
      side="left"
      size="md"
      onClose={onClose}
      title="Filtros"
      actions={
        <>
          <Button variant="secondary" iconLeading={<RotateCcw size={16} />} onClick={() => onApply(emptyDashboardFilters())}>
            Limpar Filtro
          </Button>
          <Button variant="primary" onClick={() => onApply(draft)}>
            Aplicar
          </Button>
        </>
      }
    >
      <div className={styles.sheetStack}>
        {FILTER_FIELDS.map((f) => (
          <MultiSelect
            key={f.key}
            id={`dashboard-filter-${f.key}`}
            label={draft[f.key].length > 0 ? `${f.label}(${draft[f.key].length})` : f.label}
            placeholder="Todos"
            selectAll
            options={optionsOf(f.key)}
            value={draft[f.key]}
            onChange={(values) => setDraft((d) => ({ ...d, [f.key]: values }))}
          />
        ))}
      </div>
    </Sheet>
  );
}
