import { useId, useState } from 'react';
import { Button, Select } from '@smartleader/ui';
import { ArrowLeft, Download, Search, SlidersHorizontal, Target } from 'lucide-react';
import { useMetas } from '../../../../hooks/useMetas';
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
  const { cycles, activeCycle, setActiveCycleId, hiddenDropdownCycleIds, deletedCycleIds } =
    useMetas();
  const cycleSelectId = useId();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [columnsModalOpen, setColumnsModalOpen] = useState(false);

  /* Mesma lista do seletor da aba OKR, e o mesmo estado (`activeCycleId` do contexto):
     o ciclo selecionado é do MÓDULO, não da aba. Trocar aqui e voltar pra OKR levaria a
     pessoa pra outro ciclo sem aviso se fossem estados separados.

     Três diferenças deliberadas em relação ao seletor da aba OKR:
     · sem o X de "remover do dropdown" · aquilo é CRUD de ciclo, e Relatórios é leitura;
     · encerrado NÃO sai em cinza · lá o cinza quer dizer "fechado pra entrada de dados",
       e aqui tudo é leitura, então o cinza sugeriria indisponível justamente no ciclo que
       mais se relata;
     · standby fica FORA · ciclo que não começou não tem check-in, e o relatório sairia
       vazio sem nada na tela explicando por quê (a aba OKR tem o `CycleStandbyBanner`
       pra isso, Relatórios não tem). */
  const cycleOptions = [...cycles]
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .filter(
      c =>
        !deletedCycleIds.has(c.id) &&
        c.status !== 'standby' &&
        // O selecionado nunca some da lista, mesmo escondido do dropdown.
        (c.id === activeCycle?.id || !hiddenDropdownCycleIds.has(c.id)),
    )
    .map(c => ({ value: c.id, label: c.name }));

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
  /* O Relatório Completo do Ciclo é uma linha POR CICLO · ele compara os ciclos entre si.
     Recortar num ciclo só esvaziaria a própria pergunta do relatório, então lá o seletor
     não aparece e a busca ocupa a toolbar inteira (o `flex: 1` do wrapper já faz isso
     sozinho quando o irmão sai). */
  const showCycleSelect = selectedType !== 'relatorio-completo-ciclo';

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
        {/* Seletor de ciclo no lugar do Filtro Smart · o Filtro Smart nasceu `disabled`
            (D12) e ocupava a única âncora à direita da toolbar. Ciclo é a pergunta que
            todo relatório precisa responder antes de qualquer filtro. */}
        {/* Sem ciclo nenhum cadastrado não há o que selecionar · a toolbar fica só com a
            busca em vez de um seletor vazio prometendo escolha que não existe. */}
        {showCycleSelect && activeCycle && (
          <div className={styles.toolbarCycle}>
            <Select
              id={cycleSelectId}
              searchable={false}
              value={activeCycle.id}
              onChange={setActiveCycleId}
              options={cycleOptions}
              triggerText={`Ciclo: ${activeCycle.name}`}
              ariaLabel="Selecionar ciclo do relatório"
            />
          </div>
        )}
        {/* Baixar e Visibilidade das colunas subiram do header do card para cá · são ações
            do RELATÓRIO inteiro, não daquela tabela, e no header do card competiam com o
            título e a contagem de linhas. Aqui ficam na mesma linha dos outros controles
            de relatório (busca e ciclo), que é onde a pessoa já está operando. */}
        <Button size="md" iconLeading={<Download size={16} strokeWidth={2} />}>
          Baixar Relatório
        </Button>
        <button
          type="button"
          className={styles.toolbarIconBtn}
          aria-label="Visibilidade das colunas"
          onClick={() => setColumnsModalOpen(true)}
        >
          <SlidersHorizontal size={18} strokeWidth={2} />
        </button>
      </div>

      {/* Modelo por perfil de relatório · Time e Ciclo têm tabela própria. */}
      {selectedType === 'relatorio-por-time' ? (
        <ReportTeamTableModel
          pageSize={pageSize}
          search={search}
        />
      ) : selectedType === 'relatorio-completo-ciclo' ? (
        <ReportCycleTableModel
          pageSize={pageSize}
          search={search}
        />
      ) : (
        <ReportTableModel
          pageSize={pageSize}
          search={search}
        />
      )}

      <ColumnVisibilityModal
        open={columnsModalOpen}
        onClose={() => setColumnsModalOpen(false)}
      />
    </div>
  );
}
