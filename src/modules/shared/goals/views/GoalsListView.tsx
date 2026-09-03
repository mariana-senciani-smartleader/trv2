import { useCallback, useMemo, useRef, useState } from 'react';
import { Badge, Button, Icon, Input, SubHeader } from '@smartleader/ui';
import { ManageMenu } from '../components/ManageMenu';
import { BulkImportModal } from '../components/BulkImportModal/BulkImportModal';
import { GoalsList } from '../components/GoalsList';
import { SmartFilterSheet } from '../components/SmartFilterSheet';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  type GoalFilters,
  type ImportBatch,
} from '../components/smartFilter';
import { SEED_GOALS, buildImportedGoals, type Goal } from '../data/goals';
import type { ImportSummary } from '../components/BulkImportModal/types';
import { useProfile } from '../../../../hooks/useProfile';
import styles from './GoalsListView.module.css';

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
 */
export function GoalsListView() {
  const { currentProfile } = useProfile();
  const isAdmin = currentProfile === 'admin';

  const [search, setSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [smartOpen, setSmartOpen] = useState(false);
  const [filters, setFilters] = useState<GoalFilters>(EMPTY_FILTERS);
  const [goals, setGoals] = useState<Goal[]>(SEED_GOALS);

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

  /* Cada importação com metas criadas as adiciona no topo da lista, como cards.
     O `import_id` + a data/hora viajam no card · alimentam a Fase 2 (filtro
     "Metas em massa"). */
  const handleImported = useCallback((summary: ImportSummary, importStamp: string) => {
    setGoals((prev) => [
      ...buildImportedGoals(summary.created, summary.importId, importStamp),
      ...prev,
    ]);
  }, []);

  /* Lotes de importação (data/hora) disponíveis pro filtro "Metas em massa". */
  const batches = useMemo<ImportBatch[]>(() => {
    const map = new Map<string, number>();
    goals.forEach((g) => {
      if (g.importedAt) map.set(g.importedAt, (map.get(g.importedAt) ?? 0) + 1);
    });
    return [...map.entries()].map(([stamp, count]) => ({ stamp, count }));
  }, [goals]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return goals.filter((g) => {
      if (query && !g.title.toLowerCase().includes(query)) return false;
      /* "Metas em massa" · lotes escolhidos recortam pelas datas/horas (o mesmo
         carimbo do card). Vazio = sem filtro. */
      if (filters.massImportStamps.length > 0) {
        if (!g.importId) return false;
        if (!filters.massImportStamps.includes(g.importedAt ?? '')) return false;
      }
      return true;
    });
  }, [goals, search, filters]);

  const filterCount = activeFilterCount(filters);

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

              <ManageMenu ref={manageRef} highlight onBulkImport={() => setImportOpen(true)} />

              <Button variant="secondary" iconLeading={<Icon name="download-01" size={20} />}>
                Exportar
              </Button>

              <Button
                variant="primary"
                iconLeading={<Icon name="plus" size={20} />}
                iconTrailing={<Icon name="chevron-down" size={20} />}
              >
                Nova Meta
              </Button>
            </div>
          </div>

          <GoalsList goals={filtered} />
        </div>
      </SubHeader>

      <BulkImportModal open={importOpen} onClose={handleCloseImport} onImported={handleImported} />

      <SmartFilterSheet
        open={smartOpen}
        onClose={() => setSmartOpen(false)}
        onApply={setFilters}
        applied={filters}
        batches={batches}
        isAdmin={isAdmin}
      />
    </div>
  );
}
