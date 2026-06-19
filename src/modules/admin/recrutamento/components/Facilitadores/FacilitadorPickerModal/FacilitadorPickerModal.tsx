import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Icon, Modal } from '@smartleader/ui';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import { FACILITADOR_ETAPAS } from '../../../data/facilitador-etapas';
import {
  BulkActionPanel,
  type BulkAction,
} from '../../BulkActionPanel/BulkActionPanel';
import { AdicionadosPanel } from './AdicionadosPanel';
import { ColaboradoresTable } from './ColaboradoresTable';
import { FacilitadoresFilterSidebar } from './FacilitadoresFilterSidebar';
import {
  emptyFilterState,
  type FilterCategory,
  type FilterState,
} from './filterState';
import { StageEtapasView } from './StageEtapasView';
import styles from './FacilitadorPickerModal.module.css';

export type WizardStage = 'picker' | 'etapas';

export interface FacilitadorPickerModalProps {
  open: boolean;
  onClose: () => void;
  /** Lista total de colaboradores (vem do mock). */
  colaboradores: Colaborador[];
  /** Categorias de filtro · cada uma com options derivadas do dataset. */
  filterCategories: FilterCategory[];
  /** Estado atual dos facilitadores · vem do NovaVagaState. */
  facilitadores: Facilitador[];
  /** Resolver id → Colaborador. */
  getColaborador: (id: string) => Colaborador | undefined;
  /** Mutators do hook. */
  onAdd: (ids: string[]) => void;
  onRemove: (ids: string[]) => void;
  onUpdateEtapas: (colaboradorId: string, etapas: string[]) => void;
  /** Stage inicial · 'picker' (default · abrir do empty state ou "+ Adicionar")
     ou 'etapas' (abrir do "Editar etapas" no row da step table). */
  initialStage?: WizardStage;
  /** Facilitator a focar quando initialStage='etapas' (single mode). */
  preselectEtapaId?: string | null;
}

const PAGE_SIZE = 10;

/* Modal principal · 3 colunas. Estado local pra search + filter + paginação
   + seleção da tabela + seleção do painel direito. State persiste enquanto
   o modal está montado (zera ao fechar via useEffect cleanup). */
export function FacilitadorPickerModal({
  open,
  onClose,
  colaboradores,
  filterCategories,
  facilitadores,
  getColaborador,
  onAdd,
  onRemove,
  onUpdateEtapas,
  initialStage = 'picker',
  preselectEtapaId = null,
}: FacilitadorPickerModalProps) {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterState, setFilterState] = useState<FilterState>(() => emptyFilterState());
  const [page, setPage] = useState(1);
  /* Seleção na tabela (pra bulk add) · ids de colaboradores ainda NÃO
     adicionados como facilitadores. */
  const [selectedTableIds, setSelectedTableIds] = useState<Set<string>>(new Set());
  /* Seleção no painel direito (pra bulk remove) · ids de colaboradores que
     JÁ são facilitadores. */
  const [selectedPanelIds, setSelectedPanelIds] = useState<Set<string>>(new Set());
  /* `sessionAddIds` · ids adicionados nesta SESSÃO do modal (após abrir).
     Reset ao fechar. O painel "Adicionados" mostra só esses · facilitadores
     pré-existentes (de sessões anteriores) ficam ocultos · sensação de
     modal "fresh" a cada reabertura. */
  const [sessionAddIds, setSessionAddIds] = useState<Set<string>>(new Set());

  /* Wizard state · picker (stage 1) ↔ etapas (stage 2). */
  const [wizardStage, setWizardStage] = useState<WizardStage>(initialStage);

  /* Callback ref · captura o node do modal panel pra portalizar o
     BulkActionPanel DENTRO dele (sempre acima do footer, nunca atrás do
     toolbar de dev). */
  const [modalPanelNode, setModalPanelNode] = useState<HTMLDivElement | null>(null);
  /* Sincroniza initialStage quando o modal abre · permite reabrir direto
     em stage 2 via "Editar etapas" da step table. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza o wizard stage quando o modal abre (reabrir direto em stage 2) · reação a mudança de prop
    if (open) setWizardStage(initialStage);
  }, [open, initialStage]);

  /* Debounce do search · 200ms · evita re-filter a cada keystroke. */
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(id);
  }, [search]);

  /* Reset state local quando o modal fecha · evita "lembrança" entre aberturas.
     wizardStage NÃO reseta aqui · controlado pelo effect de open+initialStage
     acima (permite reabrir em stage 2 quando vier do "Editar etapas"). */
  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset do estado local quando o modal fecha · evita "lembrança" entre aberturas
      setSearch('');
      setDebouncedSearch('');
      setFilterState(emptyFilterState());
      setPage(1);
      setSelectedTableIds(new Set());
      setSelectedPanelIds(new Set());
      setSessionAddIds(new Set());
    }
  }, [open]);

  const alreadyAddedIds = useMemo(
    () => new Set(facilitadores.map((f) => f.colaboradorId)),
    [facilitadores],
  );

  /* Aplicar filtros + search. Search match em name OU role (lowercase).

     Comportamento de re-abertura · facilitadores já adicionados (pré-sessão,
     i.e., não em sessionAddIds) ficam OCULTOS da tabela central por default.
     Só aparecem quando search está ativo · aí mostram com badge "Já
     adicionado" pra dar feedback ao user. */
  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const isSearching = q.length > 0;
    return colaboradores.filter((c) => {
      /* Filtros · intersecção · só passa se match TODAS as categorias com
         valores selecionados. Categoria sem valor selecionado = wildcard. */
      for (const cat of filterCategories) {
        const selected = filterState[cat.id];
        if (selected.size === 0) continue;
        if (!selected.has(c[cat.id as keyof Colaborador] as string)) {
          return false;
        }
      }
      /* Search · só aplica se q não vazio. */
      if (q && !c.name.toLowerCase().includes(q) && !c.role.toLowerCase().includes(q)) {
        return false;
      }
      /* Já adicionado (pré-sessão) · esconde da tabela quando NÃO searching.
         Quando searching, mostra com badge "Já adicionado" via ColaboradoresTable.
         Just-added nesta sessão (sessionAddIds) também conta como adicionado
         · esconde igual. */
      if (alreadyAddedIds.has(c.id) && !isSearching) {
        return false;
      }
      return true;
    });
  }, [colaboradores, filterCategories, filterState, debouncedSearch, alreadyAddedIds]);

  /* Reset pra página 1 quando filter ou search mudam · evita ficar em página
     que não existe mais após filter. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- volta pra página 1 quando filtro/search mudam · evita ficar numa página que não existe mais
    setPage(1);
  }, [debouncedSearch, filterState]);

  /* Slice da página atual. */
  const pageItems = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  /* Handlers · tabela. */
  function handleTableToggle(id: string, next: boolean) {
    setSelectedTableIds((prev) => {
      const out = new Set(prev);
      if (next) out.add(id);
      else out.delete(id);
      return out;
    });
  }

  function handleSelectAllInPage(next: boolean) {
    setSelectedTableIds((prev) => {
      const out = new Set(prev);
      for (const c of pageItems) {
        if (alreadyAddedIds.has(c.id)) continue;
        if (next) out.add(c.id);
        else out.delete(c.id);
      }
      return out;
    });
  }

  function handleSelectAllFiltered() {
    const out = new Set<string>();
    for (const c of filtered) {
      if (!alreadyAddedIds.has(c.id)) out.add(c.id);
    }
    setSelectedTableIds(out);
  }

  function handleAddOne(id: string) {
    onAdd([id]);
    setSessionAddIds((prev) => {
      const out = new Set(prev);
      out.add(id);
      return out;
    });
  }

  function handleBulkAdd() {
    const ids = Array.from(selectedTableIds);
    onAdd(ids);
    setSessionAddIds((prev) => {
      const out = new Set(prev);
      for (const id of ids) out.add(id);
      return out;
    });
    setSelectedTableIds(new Set());
  }

  /* Handlers · painel direito. */
  function handlePanelToggle(id: string, next: boolean) {
    setSelectedPanelIds((prev) => {
      const out = new Set(prev);
      if (next) out.add(id);
      else out.delete(id);
      return out;
    });
  }

  function handlePanelSelectAll(next: boolean) {
    if (next) {
      /* "Selecionar todos" no painel direito opera só sobre os facilitadores
         VISÍVEIS (sessão atual) · não sobre os pré-existentes ocultos. */
      const visibleIds = facilitadores
        .filter((f) => sessionAddIds.has(f.colaboradorId))
        .map((f) => f.colaboradorId);
      setSelectedPanelIds(new Set(visibleIds));
    } else {
      setSelectedPanelIds(new Set());
    }
  }

  function handleBulkRemove() {
    const ids = Array.from(selectedPanelIds);
    onRemove(ids);
    setSelectedPanelIds(new Set());
    setSessionAddIds((prev) => {
      const out = new Set(prev);
      for (const id of ids) out.delete(id);
      return out;
    });
  }

  /* Stage 2 · recebe Map<id, etapas[]> e propaga pra hook. */
  function handleSaveEtapasBulk(etapasByFacilitator: Map<string, string[]>) {
    for (const [colaboradorId, etapas] of etapasByFacilitator) {
      onUpdateEtapas(colaboradorId, etapas);
    }
  }

  function handleAdvanceToEtapas() {
    setWizardStage('etapas');
  }

  function handleConcluir() {
    /* Concluir · state já está salvo via onUpdateEtapas conforme user mexe.
       Só fecha. Reset acontece naturalmente quando reabrir (initialStage). */
    onClose();
  }

  /* Bulk action panel · só uma instância pode estar visível por vez.
     Prioridade · seleção na tabela (mais comum) > seleção no painel. */
  const tableSelectionCount = selectedTableIds.size;
  const panelSelectionCount = selectedPanelIds.size;
  /* Total filtrado pra "Selecionar todos" só dos NÃO adicionados. */
  const totalFilteredSelectable = filtered.filter(
    (c) => !alreadyAddedIds.has(c.id),
  ).length;

  let bulkPanelProps: React.ComponentProps<typeof BulkActionPanel> | null = null;
  if (tableSelectionCount > 0) {
    const addAction: BulkAction = {
      id: 'add-bulk',
      label: 'Adicionar facilitadores',
      icon: <Icon name="user-plus-02" size={20} />,
      onClick: handleBulkAdd,
    };
    bulkPanelProps = {
      open: true,
      selectedCount: tableSelectionCount,
      totalFiltered: totalFilteredSelectable,
      countLabel: 'Colaboradores selecionados',
      onCancel: () => setSelectedTableIds(new Set()),
      onSelectAll: handleSelectAllFiltered,
      actions: [addAction],
    };
  } else if (panelSelectionCount > 0) {
    const removeAction: BulkAction = {
      id: 'remove-bulk',
      label: 'Remover facilitadores',
      icon: <Icon name="trash-01" size={20} />,
      destructive: true,
      separated: true,
      onClick: handleBulkRemove,
    };
    bulkPanelProps = {
      open: true,
      selectedCount: panelSelectionCount,
      totalFiltered: facilitadores.length,
      countLabel: 'Facilitadores selecionados',
      onCancel: () => setSelectedPanelIds(new Set()),
      onSelectAll: () => handlePanelSelectAll(true),
      actions: [removeAction],
    };
  }

  /* Header content dinâmico por stage. */
  const isPicker = wizardStage === 'picker';
  const modalTitle = isPicker ? 'Selecionar facilitadores' : 'Definição de etapas';
  const modalSubtitle = isPicker
    ? 'Busque colaboradores que atuarão como facilitadores no processo seletivo'
    : 'Selecione quais etapas os facilitadores irão atuar no processo seletivo da vaga';

  /* Footer actions dinâmico por stage. Stage 1 · Próximo (disabled se 0 fac).
     Stage 2 · Concluir. */
  const footerActions = isPicker ? (
    <div className={styles.modalActions}>
      <Button variant="secondary" onClick={onClose}>
        Fechar
      </Button>
      <Button
        variant="primary"
        iconTrailing={<Icon name="arrow-right" size={16} />}
        onClick={handleAdvanceToEtapas}
        disabled={facilitadores.length === 0}
      >
        Próximo
      </Button>
    </div>
  ) : (
    /* Stage 2 · botão "Voltar" permite retornar ao picker (stage 1)
       pra adicionar mais facilitadores · X do header continua fechando
       o modal todo. */
    <div className={styles.modalActions}>
      <Button
        variant="secondary"
        iconLeading={<Icon name="arrow-left" size={16} />}
        onClick={() => setWizardStage('picker')}
      >
        Voltar
      </Button>
      <Button
        variant="primary"
        iconLeading={<Icon name="check" size={16} />}
        onClick={handleConcluir}
      >
        Concluir
      </Button>
    </div>
  );

  return (
    <>
      <Modal
        ref={setModalPanelNode}
        open={open}
        onClose={onClose}
        title={modalTitle}
        subtitle={modalSubtitle}
        size="xl"
        maxHeight="viewport"
        className={styles.modal}
        actions={footerActions}
      >
        {/* Wizard stage · key force remount no toggle picker↔etapas ·
           animação CSS slide-in (mesmo pattern do filter drilldown ·
           forward = picker→etapas direita, backward não existe nesse flow
           mas mantemos forward sempre por simplicidade). */}
        <div
          className={styles.wizardStage}
          key={wizardStage}
          data-direction="forward"
        >
          {isPicker ? (
            <div className={styles.modalBody}>
              <FacilitadoresFilterSidebar
                categories={filterCategories}
                state={filterState}
                onChange={setFilterState}
                onClear={() => setFilterState(emptyFilterState())}
              />
              <ColaboradoresTable
                filtered={filtered}
                pageItems={pageItems}
                alreadyAddedIds={alreadyAddedIds}
                selectedIds={selectedTableIds}
                onToggleSelect={handleTableToggle}
                onSelectAllInPage={handleSelectAllInPage}
                onAddOne={handleAddOne}
                search={search}
                onSearchChange={setSearch}
                page={page}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
              />
              <AdicionadosPanel
                facilitadores={facilitadores.filter((f) =>
                  sessionAddIds.has(f.colaboradorId),
                )}
                getColaborador={getColaborador}
                selectedIds={selectedPanelIds}
                onToggleSelect={handlePanelToggle}
                onSelectAll={handlePanelSelectAll}
                onRemove={(ids) => {
                  onRemove(ids);
                  setSelectedPanelIds((prev) => {
                    const out = new Set(prev);
                    for (const id of ids) out.delete(id);
                    return out;
                  });
                  setSessionAddIds((prev) => {
                    const out = new Set(prev);
                    for (const id of ids) out.delete(id);
                    return out;
                  });
                }}
              />
            </div>
          ) : (
            /* Stage 2 mostra APENAS os facilitadores adicionados nesta sessão
               do modal (sessionAddIds) · facilitadores pré-existentes (já
               adicionados em sessões anteriores) ficam de fora · user está
               definindo etapas pras pessoas que ACABOU de adicionar.
               Fallback (entry via initialStage='etapas') · usa lista completa
               quando sessionAddIds está vazio · preserva backward compat. */
            <StageEtapasView
              facilitadores={
                sessionAddIds.size > 0
                  ? facilitadores.filter((f) =>
                      sessionAddIds.has(f.colaboradorId),
                    )
                  : facilitadores
              }
              getColaborador={getColaborador}
              preselectId={preselectEtapaId}
              onSaveEtapas={handleSaveEtapasBulk}
            />
          )}
        </div>
      </Modal>
      {/* BulkActionPanel portalizado pro modal panel · `position: absolute;
         bottom: 100px` (acima do footer Fechar/Próximo) · sempre visível
         dentro do modal independente de scroll interno · z-index 5 evita
         conflito com tooltips/dropdowns. Stage 2 tem seu próprio bulk
         panel renderizado por StageEtapasView. */}
      {isPicker && bulkPanelProps && modalPanelNode &&
        createPortal(
          <BulkActionPanel {...bulkPanelProps} positioning="parent" />,
          modalPanelNode,
        )
      }
    </>
  );
}

/* Re-export pra ergonomia do consumer · permite importar tudo do orquestrador. */
export type { FilterCategory } from './FacilitadoresFilterSidebar';
export { FACILITADOR_ETAPAS };
