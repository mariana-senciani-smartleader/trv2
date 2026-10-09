import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Badge, Button, Icon, Input, SubHeader, Tag } from '@smartleader/ui';
import { ManageMenu } from '../components/ManageMenu';
import { ExportMenu } from '../components/ExportMenu';
import { ImportReportModal } from '../components/ImportReportModal';
import { BulkImportModal } from '../components/BulkImportModal/BulkImportModal';
import { GoalsList } from '../components/GoalsList';
import { SmartFilterSheet } from '../components/SmartFilterSheet';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  categoriesFor,
  filtersFromParams,
  isCategoryActive,
  paramsFromFilters,
  type GoalFilters,
  type ImportBatch,
} from '../components/smartFilter';
import { SEED_GOALS, buildImportedGoals, type Goal } from '../data/goals';
import type { ImportSummary } from '../components/BulkImportModal/types';
import {
  SEED_RECORDS,
  recordFromSummary,
  type ImportRecord,
} from '../components/BulkImportModal/importRecords';
import { useProfile } from '../../../../hooks/useProfile';
import styles from './GoalsListView.module.css';

/** Metas de abertura · as da tela + as criadas pelas cargas de exemplo do
 *  Relatório de importação de metas, pra o Smart Filter já ter lotes e bater com o
 *  histórico. */
const INITIAL_GOALS: Goal[] = [
  ...SEED_RECORDS.flatMap((r) => (r.created > 0 ? buildImportedGoals(r.created, r.id, r.stamp) : [])),
  ...SEED_GOALS,
];

/* Abas de segundo nível · decorativas neste starter point (ver o comentário de
   escopo em `index.tsx`). A ativa é fixa, não guardada em state: rota em state
   seria roteamento soft, proibido pelo invariante #16. */
const SUB_TABS = [
  { label: 'Lista', active: true },
  { label: 'Ciclos', active: false },
  { label: 'Pendências', active: false },
];

/**
 * Aba "Lista" do módulo de Metas.
 *
 * Header de ações (busca + Filtro Smart + Gerenciar + Exportar + Nova Meta) e a
 * lista de metas em cards, reproduzindo a tela atual. As metas criadas pela
 * importação em massa entram como cards novos no topo da lista.
 *
 * Smart Filter · as categorias do filtro de Metas em produção (ver
 * `smartFilter.ts`) + "Metas em massa". O filtro mora na URL
 * (`?batch=<id>&year=2025...`) e cada valor aplicado vira tag removível acima da
 * lista. Só "Metas em massa" recorta os cards: as metas mock não têm regional,
 * unidade, cargo etc. pra filtrar · as demais ficam aplicadas (URL, contador,
 * tags) sem mudar a lista.
 *
 * Exportar · as opções da tela real (inertes) + "Relatório de importação de metas", que
 * abre o histórico das cargas num modal. Os lotes do Smart Filter saem desse
 * mesmo histórico.
 */
export function GoalsListView() {
  const { currentProfile } = useProfile();

  const [search, setSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [smartOpen, setSmartOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  /* Histórico de cargas · Relatório de importação de metas e lotes do Smart Filter. */
  const [records, setRecords] = useState<ImportRecord[]>(SEED_RECORDS);
  const [searchParams, setSearchParams] = useSearchParams();

  /* Wrapper do "Gerenciar" · o foco volta pra cá quando o modal fecha. */
  const manageRef = useRef<HTMLDivElement>(null);

  const handleCloseImport = useCallback(() => {
    setImportOpen(false);
    /* Devolve o foco ao botão que abriu o fluxo. A armadilha de foco do `Modal`
       do DS restaura o elemento que estava ativo na abertura, mas ali o ativo
       era o ITEM DO MENU, que desmonta quando o menu fecha · com o nó fora do
       documento a restauração não acontece e o foco cairia no body. Por isso o
       retorno é explícito aqui. */
    manageRef.current?.querySelector('button')?.focus();
  }, []);

  /* Toda importação concluída entra no histórico; as metas criadas entram no
     topo da lista, carimbadas com o lote (id + data/hora) · alimentam o filtro
     "Metas em massa". */
  const handleImported = useCallback((summary: ImportSummary, importStamp: string, fileName: string) => {
    setRecords((prev) => [recordFromSummary(summary, importStamp, fileName), ...prev]);
    if (summary.created > 0) {
      setGoals((prev) => [...buildImportedGoals(summary.created, summary.importId, importStamp), ...prev]);
    }
  }, []);

  /* Lotes do Smart Filter · derivados do histórico, só os que criaram metas. */
  const batches = useMemo<ImportBatch[]>(
    () =>
      records
        .filter((r) => r.created > 0)
        .map((r) => ({ id: r.id, stamp: r.stamp, fileName: r.fileName, count: r.created })),
    [records],
  );

  const categories = useMemo(() => categoriesFor(currentProfile, batches), [currentProfile, batches]);

  /* Categoria que o perfil não vê não filtra, mesmo se vier na URL. */
  const filters = useMemo<GoalFilters>(
    () => filtersFromParams(searchParams, categories),
    [searchParams, categories],
  );
  const applyFilters = (next: GoalFilters) => setSearchParams(paramsFromFilters(next, categories));

  const batchIds = useMemo(() => filters['mass-import'] ?? [], [filters]);

  /* "Ver metas na lista" do relatório · fecha o modal e recorta a Lista pelo lote. */
  const viewBatch = (batchId: string) => {
    setReportOpen(false);
    applyFilters({ 'mass-import': [batchId] });
  };

  /* Busca diferida · o campo responde na hora e a lista re-renderiza depois. */
  const deferredSearch = useDeferredValue(search);

  /* Uma tag por valor aplicado · "Unidades: Hotel Atlântica Barra". */
  const activeTags = categories
    .filter((c) => isCategoryActive(filters, c))
    .flatMap((c) =>
      (filters[c.id] ?? []).map((value) => ({
        key: `${c.id}:${value}`,
        label: `${c.label}: ${c.options.find((o) => o.value === value)?.label ?? value}`,
        remove: () =>
          applyFilters({ ...filters, [c.id]: (filters[c.id] ?? []).filter((v) => v !== value) }),
      })),
    );

  const filtered = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return goals.filter((g) => {
      if (query && !g.title.toLowerCase().includes(query)) return false;
      /* "Metas em massa" · lotes escolhidos recortam pelo id do lote carimbado
         no card. Vazio = sem filtro. */
      if (batchIds.length > 0 && (!g.importId || !batchIds.includes(g.importId))) return false;
      return true;
    });
  }, [goals, deferredSearch, batchIds]);

  const filterCount = activeFilterCount(filters, categories);

  return (
    <div className={styles.body}>
      <SubHeader variant="tabs" tabs={SUB_TABS}>
        <div className={styles.panel}>
          <div className={styles.toolbar}>
            <div className={styles.search}>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Digite parte da descrição da meta"
                iconLeading={<Icon name="search-md" size={20} />}
                aria-label="Buscar meta pela descrição"
              />
            </div>

            <div className={styles.actions}>
              <Button
                variant="secondary"
                iconLeading={<Icon name="filter-lines" size={20} />}
                iconTrailing={
                  filterCount > 0 ? (
                    <Badge size="sm" color="brand">
                      {filterCount}
                    </Badge>
                  ) : undefined
                }
                onClick={() => setSmartOpen(true)}
              >
                Filtro Smart
              </Button>

              <ManageMenu ref={manageRef} onBulkImport={() => setImportOpen(true)} />

              <ExportMenu
                showImportReport={currentProfile === 'admin'}
                onOpenImportReport={() => setReportOpen(true)}
              />

              <Button
                variant="primary"
                iconLeading={<Icon name="plus" size={20} />}
                iconTrailing={<Icon name="chevron-down" size={20} />}
              >
                Nova Meta
              </Button>
            </div>
          </div>

          {activeTags.length > 0 && (
            <div className={styles.activeFilters} aria-label="Filtros aplicados">
              <span className={styles.activeFiltersLabel}>Filtros:</span>
              {activeTags.map((tag) => (
                <Tag key={tag.key} size="md" action="xClose" onClose={tag.remove}>
                  {tag.label}
                </Tag>
              ))}
              <Button variant="link-gray" size="sm" onClick={() => applyFilters(EMPTY_FILTERS)}>
                Limpar filtros
              </Button>
            </div>
          )}

          {/* `key` pelo lote · filtro novo volta pra página 1 e zera a seleção. */}
          <GoalsList key={batchIds.join(',')} goals={filtered} />
        </div>
      </SubHeader>

      <BulkImportModal open={importOpen} onClose={handleCloseImport} onImported={handleImported} />

      <ImportReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        records={records}
        onViewBatch={viewBatch}
      />

      <SmartFilterSheet
        open={smartOpen}
        onClose={() => setSmartOpen(false)}
        onApply={applyFilters}
        applied={filters}
        categories={categories}
      />
    </div>
  );
}
