import { useState } from 'react';
import { ChevronDown, FileSignature, FileText, Filter, RotateCcw } from 'lucide-react';
import { Badge, Button, DropdownMenu, MultiSelect, Sheet } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { EMPLOYEES, findEmployee } from '../../data/employees';
import { optionsFor } from '../../rules/automation';
import { evaluatorIds } from '../../rules/metrics';
import {
  applyFilters,
  emptyDashboardFilters,
  filterCount,
  type DashboardFilterKey,
  type DashboardFilters,
} from '../../rules/tracking';
import type { MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { ComparisonPanel, EvolutionPanel, IndicatorsPanel } from './DashboardPanels';
import { ProgressByPanel } from './ProgressByPanel';

const EXPORT_TOAST = 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.';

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

interface DashboardTabProps {
  evaluation: MassEvaluation;
  all: MassEvaluation[];
  manager: boolean;
  /** Pessoa do perfil atual · recorta a "Média das Avaliações" do líder. */
  viewerId: string;
}

/* Aba Dashboard (`BulkEvaluationDashboardTab`) · os filtros valem para os
   quatro painéis. Células e Turnos da produção não existem no quadro mock. */
export function DashboardTab({ evaluation, all, manager, viewerId }: DashboardTabProps) {
  const toast = useToast();
  const [filters, setFilters] = useState<DashboardFilters>(emptyDashboardFilters);
  const [draft, setDraft] = useState<DashboardFilters>(filters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = applyFilters(evaluation, filters, findEmployee);
  const count = filterCount(filters);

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

  const exportItems = manager
    ? [
        'Gerar Relatório Completo',
        'Gerar Relatório Simplificado',
        'Gerar Relatório de Assinaturas Individuais',
        'Gerar Relatório de Assinaturas Consolidado',
      ]
    : [
        'Exportar Relatório Simplificado',
        'Exportar Relatório Consolidado',
        'Gerar Relatório de Assinaturas Individuais',
        'Gerar Relatório de Assinaturas Consolidado',
      ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.toolbar}>
        <span className={styles.spacer} />
        <Button
          size="sm"
          variant="secondary"
          iconLeading={<Filter size={16} />}
          onClick={() => {
            setDraft(filters);
            setFiltersOpen(true);
          }}
        >
          Filtros
          {count > 0 && (
            <Badge size="sm" color="error">
              {String(count).padStart(2, '0')}
            </Badge>
          )}
        </Button>
        <DropdownMenu
          placement="bottom-end"
          trigger={
            <Button size="sm" variant="secondary" iconTrailing={<ChevronDown size={16} />}>
              Ações
            </Button>
          }
          items={exportItems.map((label) => ({
            id: label,
            label,
            icon: label.includes('Assinaturas') ? <FileSignature size={16} /> : <FileText size={16} />,
            onSelect: () => toast.show({ message: EXPORT_TOAST }),
          }))}
        />
      </div>

      <IndicatorsPanel
        evaluation={filtered}
        full={all.find((e) => e.id === evaluation.id) ?? evaluation}
        directReportIds={manager ? undefined : new Set(EMPLOYEES.filter((e) => e.leaderId === viewerId).map((e) => e.id))}
      />
      <EvolutionPanel evaluation={filtered} />
      <ProgressByPanel evaluation={filtered} manager={manager} />
      <ComparisonPanel evaluation={filtered} all={all} />

      {filtersOpen && (
        <Sheet
          open
          side="left"
          size="md"
          onClose={() => setFiltersOpen(false)}
          title="Filtros"
          actions={
            <>
              <Button
                variant="secondary"
                iconLeading={<RotateCcw size={16} />}
                onClick={() => {
                  setDraft(emptyDashboardFilters());
                  setFilters(emptyDashboardFilters());
                  setFiltersOpen(false);
                }}
              >
                Limpar Filtro
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setFilters(draft);
                  setFiltersOpen(false);
                }}
              >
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
      )}
    </div>
  );
}
