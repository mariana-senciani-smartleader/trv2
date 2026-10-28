import { useState } from 'react';
import { ChevronDown, FileSignature, FileText, Filter } from 'lucide-react';
import { Badge, Button, DropdownMenu } from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { EMPLOYEES, findEmployee } from '../../data/employees';
import { applyFilters, emptyDashboardFilters, filterCount, type DashboardFilters } from '../../rules/tracking';
import type { MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { DashboardFiltersSheet } from './DashboardFiltersSheet';
import { ComparisonPanel, EvolutionPanel, IndicatorsPanel } from './DashboardPanels';
import { ProgressByPanel } from './ProgressByPanel';

const EXPORT_TOAST = 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.';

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
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = applyFilters(evaluation, filters, findEmployee);
  const count = filterCount(filters);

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
          onClick={() => setFiltersOpen(true)}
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
        <DashboardFiltersSheet
          evaluation={evaluation}
          applied={filters}
          onApply={(next) => {
            setFilters(next);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </div>
  );
}
