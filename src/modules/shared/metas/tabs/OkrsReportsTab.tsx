import { useState } from 'react';
import { Button } from '@smartleader/ui';
import { ArrowLeft, Funnel, Search, Target } from 'lucide-react';
import { REPORT_TYPES } from '../logic/reports';
import ReportTypesList from '../components/ReportTypesList';
import ReportTableModel from '../components/ReportTableModel';
import ReportTeamTableModel from '../components/ReportTeamTableModel';
import ReportCycleTableModel from '../components/ReportCycleTableModel';
import ColumnVisibilityModal from '../components/modals/ColumnVisibilityModal';
import styles from '../styles/reports.module.css';

/** Itens por página por tipo de relatório · default 5. */
const PAGE_SIZE_BY_TYPE: Record<string, number> = {
  'resumo-okrs': 10,
};

export default function OkrsReportsTab() {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);

  if (!selectedType) {
    return (
      <ReportTypesList
        onSelect={typeId => {
          setSelectedType(typeId);
          setSearch('');
        }}
      />
    );
  }

  const currentType = REPORT_TYPES.find(t => t.id === selectedType);
  const pageSize = PAGE_SIZE_BY_TYPE[selectedType] ?? 5;

  return (
    <div className={styles.shell}>
      <div className={styles.levelHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => setSelectedType(null)}
        >
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          Voltar
        </button>
        <div className={styles.levelHeaderRow}>
          <h2 className={styles.levelTitle}>
            <span className={styles.levelTitleIcon}>
              <Target size={14} strokeWidth={2} aria-hidden="true" />
            </span>
            {currentType?.label}
          </h2>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.toolbarSearchWrapper}>
          <Search size={16} className={styles.toolbarSearchIcon} aria-hidden="true" />
          <input
            type="search"
            className={styles.toolbarSearchInput}
            placeholder="Pesquisar relatório"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          size="md"
          iconLeading={<Funnel size={16} strokeWidth={2} />}
          disabled
        >
          Filtro Smart
        </Button>
      </div>

      {/* Modelo por perfil de relatório · Time e Ciclo têm tabela própria. */}
      {selectedType === 'relatorio-por-time' ? (
        <ReportTeamTableModel
          pageSize={pageSize}
          search={search}
          onOpenColumns={() => setColumnsModalOpen(true)}
        />
      ) : selectedType === 'relatorio-completo-ciclo' ? (
        <ReportCycleTableModel
          pageSize={pageSize}
          search={search}
          onOpenColumns={() => setColumnsModalOpen(true)}
        />
      ) : (
        <ReportTableModel
          pageSize={pageSize}
          search={search}
          onOpenColumns={() => setColumnsModalOpen(true)}
        />
      )}

      <ColumnVisibilityModal
        open={columnsModalOpen}
        onClose={() => setColumnsModalOpen(false)}
      />
    </div>
  );
}
