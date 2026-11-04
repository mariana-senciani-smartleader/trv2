import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  MouseEvent as ReactMouseEvent,
  TransitionEvent as ReactTransitionEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AvatarLabelGroup,
  Button,
  Checkbox,
  Icon,
  Input,
  Modal,
  Pagination,
  Tooltip,
} from '@smartleader/ui';
import type { Colaborador, Facilitador } from '../../../data/facilitadores-types';
import {
  FACILITADOR_ETAPAS,
  getEtapaLabel,
} from '../../../data/facilitador-etapas';
import { useToast } from '../../../../../../hooks/useToast';
import { useDismissable } from '../../../hooks/useDismissable';
import { Chip } from '../FacilitadorPickerModal/Chip';
import { FacilitadorEtapasSidepanel } from '../FacilitadorEtapasSidepanel/FacilitadorEtapasSidepanel';
import styles from './FacilitadoresTable.module.css';

export interface FacilitadoresTableProps {
  facilitadores: Facilitador[];
  getColaborador: (id: string) => Colaborador | undefined;
  /** Click no "+ Adicionar facilitador" · abre o modal em stage picker. */
  onAddFacilitador: () => void;
  /** Aplica etapas pra um facilitator (chamado pelo sidepanel ao Salvar). */
  onUpdateEtapas: (colaboradorId: string, etapas: string[]) => void;
  /** Remove um ou mais facilitadores. */
  onRemove: (colaboradorIds: string[]) => void;
  /** Desfazer remoção · re-insere os removidos com etapas/posição (undo). */
  onRestore: (items: { facilitador: Facilitador; index: number }[]) => void;
}

const PAGE_SIZE = 10;
const MENU_WIDTH = 200;

/* Tabela exibida na Step 4 view DEPOIS que o user clica Concluir no modal.
   Substitui o empty state. Funcionalidades:
   · Search local + "+ Adicionar facilitador" CTA
   · Click numa row · abre sidepanel à direita pra editar etapas (single)
   · Checkbox · marca pra bulk · sidepanel vira bulk mode (≥2 selecionados)
   · Sidepanel · `[Remover · Cancelar · Salvar]` · pending changes locais
   · Unsaved changes guard · modal de confirmação ao trocar focus enquanto
     há pending changes

   Quando a lista zera (user remove todos), o consumidor (FacilitadoresStep)
   volta a renderizar o empty state. */
export function FacilitadoresTable({
  facilitadores,
  getColaborador,
  onAddFacilitador,
  onUpdateEtapas,
  onRemove,
  onRestore,
}: FacilitadoresTableProps) {
  const { show: showToast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  /* Menu de ações (kebab) por linha · portalizado (escapa do transform do
     .stepStage + do overflow da tabela). */
  const [menuRowId, setMenuRowId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(
    null,
  );
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenuRowId(null);
    setMenuPos(null);
  }, []);

  /* ESC + click-fora fecham o menu (o botão âncora não conta como "fora"). */
  useDismissable(menuPanelRef, anchorRef, menuRowId !== null, closeMenu);

  /* Posiciona/reposiciona o menu ancorado ao kebab · right-align · acompanha
     scroll/resize em vez de fechar. */
  useEffect(() => {
    if (menuRowId === null) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setMenuPos({
        top: rect.bottom + 4,
        left: Math.max(8, rect.right - MENU_WIDTH),
      });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [menuRowId]);

  /* Foco da edição inline · row click (single mode). */
  const [focusedId, setFocusedId] = useState<string | null>(null);
  /* Seleção via checkboxes (bulk mode quando >0). */
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  /* Dirty state reportado pelo sidepanel · controla o unsaved guard. */
  const [sidepanelIsDirty, setSidepanelIsDirty] = useState(false);

  /* pendingSwitch · transição que o user tentou disparar enquanto havia
     pending changes · espera confirmação no modal antes de aplicar. */
  type PendingSwitch =
    | { type: 'focusRow'; rowId: string | null }
    | { type: 'toggleCheckbox'; rowId: string; next: boolean }
    | null;
  const [pendingSwitch, setPendingSwitch] = useState<PendingSwitch>(null);

  /* State machine pra slide-out animation · keep mounted durante o close
     transition · espelha pattern do AnimatedReveal/Modal exit. */
  const [sidepanelShouldRender, setSidepanelShouldRender] = useState(false);
  const [lastSelected, setLastSelected] = useState<Facilitador[]>([]);

  /* Search match em name OU role do colaborador resolvido. */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return facilitadores;
    return facilitadores.filter((f) => {
      const c = getColaborador(f.colaboradorId);
      if (!c) return false;
      return (
        c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q)
      );
    });
  }, [facilitadores, getColaborador, search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- volta pra página 1 quando o search muda · evita página inexistente após filtrar
    setPage(1);
  }, [search]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);
  const pageItems = useMemo(
    () => filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page],
  );

  /* Lista do sidepanel · bulk (selectedIds) > single (focusedId) > vazia. */
  const sidepanelSelected = useMemo<Facilitador[]>(() => {
    if (selectedIds.size > 0) {
      return facilitadores.filter((f) => selectedIds.has(f.colaboradorId));
    }
    if (focusedId) {
      const f = facilitadores.find((x) => x.colaboradorId === focusedId);
      return f ? [f] : [];
    }
    return [];
  }, [facilitadores, selectedIds, focusedId]);

  const isSidepanelOpen = sidepanelSelected.length > 0;

  /* Mount o sidepanel quando abre · snapshot do selected pra renderizar
     durante o close (após close, sidepanelSelected fica vazio mas a UI
     precisa continuar mostrando o último conteúdo até a transição acabar). */
  useEffect(() => {
    if (isSidepanelOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- monta o sidepanel e tira snapshot do selected pra manter o conteúdo durante a transição de close · coordenado com CSS
      setSidepanelShouldRender(true);
      setLastSelected(sidepanelSelected);
    }
  }, [isSidepanelOpen, sidepanelSelected]);

  /* Unmount após o grid-template-columns transition completar (apenas
     quando estamos no estado fechado · ignora a transição de open). */
  function handleLayoutTransitionEnd(e: ReactTransitionEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.propertyName === 'grid-template-columns' && !isSidepanelOpen) {
      setSidepanelShouldRender(false);
    }
  }

  /* Durante o close, sidepanelSelected fica vazio · usa snapshot pra não
     piscar o conteúdo durante o slide-out. */
  const sidepanelSelectedToRender = isSidepanelOpen
    ? sidepanelSelected
    : lastSelected;

  /* ─── Switch handlers · com unsaved guard ─────────────────── */

  function tryFocusRow(rowId: string) {
    /* Click numa row · switcha pra single mode (limpa bulk se ativo).
       Se há changes pendentes E há mudança real de subject (focusedId
       diferente OU saindo de bulk pra single), dispara unsaved guard. */
    const isChangingSubject =
      focusedId !== rowId || selectedIds.size > 0;
    if (sidepanelIsDirty && isChangingSubject) {
      setPendingSwitch({ type: 'focusRow', rowId });
      return;
    }
    setSelectedIds(new Set());
    setFocusedId(rowId);
  }

  function tryToggleCheckbox(rowId: string, next: boolean) {
    if (sidepanelIsDirty) {
      setPendingSwitch({ type: 'toggleCheckbox', rowId, next });
      return;
    }
    setSelectedIds((prev) => {
      const out = new Set(prev);
      if (next) out.add(rowId);
      else out.delete(rowId);
      return out;
    });
    /* Quando entra em bulk (size > 0), limpa focused. */
    if (next) setFocusedId(null);
  }

  function confirmDiscard() {
    if (!pendingSwitch) return;
    if (pendingSwitch.type === 'focusRow') {
      setFocusedId(pendingSwitch.rowId);
      setSelectedIds(new Set());
    } else if (pendingSwitch.type === 'toggleCheckbox') {
      setSelectedIds((prev) => {
        const out = new Set(prev);
        if (pendingSwitch.next) out.add(pendingSwitch.rowId);
        else out.delete(pendingSwitch.rowId);
        return out;
      });
      if (pendingSwitch.next) setFocusedId(null);
    }
    setSidepanelIsDirty(false);
    setPendingSwitch(null);
  }

  function cancelDiscard() {
    setPendingSwitch(null);
  }

  /* ─── Sidepanel callbacks ──────────────────────────────────── */

  const handleSidepanelSave = useCallback(
    (etapas: string[]) => {
      for (const f of sidepanelSelected) {
        onUpdateEtapas(f.colaboradorId, etapas);
      }
      const count = sidepanelSelected.length;
      showToast({
        message:
          count === 1
            ? 'Etapas atualizadas'
            : `Etapas atualizadas em ${count} facilitadores`,
        variant: 'success',
      });
      /* Fecha o sidepanel · slide-out via state machine + grid transition. */
      setFocusedId(null);
      setSelectedIds(new Set());
      setSidepanelIsDirty(false);
    },
    [sidepanelSelected, onUpdateEtapas, showToast],
  );

  const handleSidepanelCancel = useCallback(() => {
    setFocusedId(null);
    setSelectedIds(new Set());
    setSidepanelIsDirty(false);
  }, []);

  /* Remoção com undo · captura a posição ANTES de remover (pro Desfazer
     recolocar no lugar), remove, e dispara o toast com ação "Desfazer".
     Usado pelo kebab (1) e pelo Remover do sidepanel/bulk (1+). */
  const removeWithUndo = useCallback(
    (toRemove: Facilitador[]) => {
      if (toRemove.length === 0) return;
      const removed = toRemove.map((f) => ({
        facilitador: f,
        index: facilitadores.findIndex(
          (x) => x.colaboradorId === f.colaboradorId,
        ),
      }));
      onRemove(toRemove.map((f) => f.colaboradorId));
      showToast({
        message:
          toRemove.length === 1
            ? 'Facilitador removido'
            : `${toRemove.length} facilitadores removidos`,
        variant: 'error',
        durationMs: 6000,
        action: { label: 'Desfazer', onAction: () => onRestore(removed) },
      });
    },
    [facilitadores, onRemove, onRestore, showToast],
  );

  const handleSidepanelRemove = useCallback(() => {
    removeWithUndo(sidepanelSelected);
    setFocusedId(null);
    setSelectedIds(new Set());
    setSidepanelIsDirty(false);
  }, [removeWithUndo, sidepanelSelected]);

  /* Page header checkbox · select all visible (na página atual). */
  const selectableInPage = pageItems;
  const selectedInPageCount = pageItems.filter((f) =>
    selectedIds.has(f.colaboradorId),
  ).length;
  const allInPageSelected =
    selectableInPage.length > 0 &&
    selectedInPageCount === selectableInPage.length;
  const someInPageSelected =
    selectedInPageCount > 0 && !allInPageSelected;

  function tryToggleSelectAllInPage(next: boolean) {
    if (sidepanelIsDirty) {
      /* Bulk select-all como caso especial · trata como focusRow=null
         (descarta single pending pra trocar pro bulk). */
      setPendingSwitch({ type: 'focusRow', rowId: null });
      return;
    }
    setSelectedIds((prev) => {
      const out = new Set(prev);
      for (const f of pageItems) {
        if (next) out.add(f.colaboradorId);
        else out.delete(f.colaboradorId);
      }
      return out;
    });
    if (next && selectableInPage.length > 0) setFocusedId(null);
  }

  /* ─── Menu de ações (kebab) · handlers ─────────────────────── */

  function openMenu(id: string, e: ReactMouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    /* Toggle · clicar de novo no mesmo kebab fecha. */
    if (menuRowId === id) {
      closeMenu();
      return;
    }
    anchorRef.current = e.currentTarget;
    setMenuRowId(id);
  }

  function handleMenuEdit(id: string | null) {
    if (!id) return;
    closeMenu();
    /* Mesmo gatilho do clique na linha · abre o sidepanel single + respeita
       o unsaved-guard. */
    tryFocusRow(id);
  }

  function handleMenuDelete(id: string | null) {
    if (!id) return;
    closeMenu();
    const f = facilitadores.find((x) => x.colaboradorId === id);
    if (f) removeWithUndo([f]);
    /* Limpa o foco/seleção daquela linha + dirty (evita guard-fantasma). */
    if (focusedId === id) setFocusedId(null);
    setSelectedIds((prev) => {
      if (!prev.has(id)) return prev;
      const out = new Set(prev);
      out.delete(id);
      return out;
    });
    setSidepanelIsDirty(false);
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar facilitador..."
            iconLeading={<Icon name="search-lg" size={16} />}
            aria-label="Pesquisar facilitador"
          />
        </div>
        <Button
          variant="primary"
          iconLeading={<Icon name="plus" size={16} />}
          onClick={onAddFacilitador}
        >
          Adicionar facilitador
        </Button>
      </header>

      <div
        className={styles.layout}
        data-sidepanel-open={isSidepanelOpen || undefined}
        onTransitionEnd={handleLayoutTransitionEnd}
      >
        <div className={styles.tableCard}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className={styles.thCheckbox}>
                    <Checkbox
                      checked={allInPageSelected}
                      indeterminate={someInPageSelected}
                      onChange={(checked) => tryToggleSelectAllInPage(checked)}
                      aria-label="Selecionar todos da página"
                    />
                  </th>
                  <th scope="col">
                    <span className={styles.thLabel}>
                      Facilitador
                      <Icon name="arrows-down" size={14} aria-hidden="true" />
                    </span>
                  </th>
                  <th scope="col" className={styles.thStatus}>
                    <span className={styles.thLabel}>
                      Status
                      <Icon name="arrows-down" size={14} aria-hidden="true" />
                    </span>
                  </th>
                  <th
                    scope="col"
                    className={styles.thActions}
                    aria-label="Ações"
                  />
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 && (
                  <tr>
                    <td colSpan={4} className={styles.tableEmpty}>
                      Nenhum facilitador encontrado.
                    </td>
                  </tr>
                )}
                {pageItems.map((f) => {
                  const c = getColaborador(f.colaboradorId);
                  if (!c) return null;
                  const isFocused = focusedId === f.colaboradorId;
                  const isSelected = selectedIds.has(f.colaboradorId);
                  return (
                    <tr
                      key={f.colaboradorId}
                      className={styles.row}
                      data-focused={isFocused || undefined}
                      data-selected={isSelected || undefined}
                      onClick={() => tryFocusRow(f.colaboradorId)}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onChange={(checked) =>
                            tryToggleCheckbox(f.colaboradorId, checked)
                          }
                          aria-label={`Selecionar ${c.name}`}
                        />
                      </td>
                      <td>
                        <AvatarLabelGroup
                          size="sm"
                          initials={c.avatarInitials}
                          color={c.avatarColor}
                          title={c.name}
                          supportingText={c.role}
                        />
                      </td>
                      <td>
                        <EtapasStatusCell etapas={f.etapas} />
                      </td>
                      <td
                        className={styles.actionsCell}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className={styles.actionsBtn}
                          onClick={(e) => openMenu(f.colaboradorId, e)}
                          data-active={
                            menuRowId === f.colaboradorId || undefined
                          }
                          aria-haspopup="menu"
                          aria-expanded={menuRowId === f.colaboradorId}
                          aria-label={`Ações para ${c.name}`}
                        >
                          <Icon name="dots-vertical" size={20} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <footer className={styles.tableFooter}>
            <Pagination
              variant="aligned-right"
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
              resultsLabel={`Resultados: ${rangeStart}-${rangeEnd} de ${total}`}
            />
          </footer>
        </div>

        {/* Sidepanel · wrap com overflow:hidden pra clipar durante slide-out.
           shouldRender mantém o sidepanel mounted DURANTE o close transition
           pra render do conteúdo enquanto a grid column collapsa de 400 → 0.
           Após `transitionend` (no .layout), `shouldRender` flipa false e o
           sidepanel desmonta. */}
        <div className={styles.sidepanelWrap}>
          {sidepanelShouldRender && (
            <FacilitadorEtapasSidepanel
              selected={sidepanelSelectedToRender}
              getColaborador={getColaborador}
              onSave={handleSidepanelSave}
              onCancel={handleSidepanelCancel}
              onRemove={handleSidepanelRemove}
              onDirtyChange={setSidepanelIsDirty}
            />
          )}
        </div>
      </div>

      {/* Unsaved changes guard · modal de confirmação ao trocar focus
         enquanto há pending changes no sidepanel. */}
      <Modal
        open={pendingSwitch !== null}
        onClose={cancelDiscard}
        title="Alterações não salvas"
        subtitle="Você tem alterações pendentes neste facilitador. Descartar ou continuar editando?"
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={cancelDiscard}>
              Continuar editando
            </Button>
            <Button variant="destructive-primary" onClick={confirmDiscard}>
              Descartar e prosseguir
            </Button>
          </>
        }
      />

      {/* Menu de ações (kebab) · portalizado pra document.body · escapa do
         transform do .stepStage + do overflow da tabela. */}
      {menuRowId !== null &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuPanelRef}
            className={styles.menu}
            style={{ top: menuPos.top, left: menuPos.left }}
            role="menu"
          >
            <div className={styles.options}>
              <button
                type="button"
                className={styles.option}
                role="menuitem"
                onClick={() => handleMenuEdit(menuRowId)}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="edit-01" size={18} />
                </span>
                Editar
              </button>
            </div>
            <div className={styles.divider} role="separator" />
            <div className={styles.options}>
              <button
                type="button"
                className={styles.option}
                data-destructive="true"
                role="menuitem"
                onClick={() => handleMenuDelete(menuRowId)}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="trash-03" size={18} />
                </span>
                Excluir
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function EtapasStatusCell({ etapas }: { etapas: string[] }) {
  if (etapas.length === 0) {
    return <span className={styles.statusEmpty}>Nenhuma etapa</span>;
  }
  if (etapas.length === FACILITADOR_ETAPAS.length) {
    return (
      <div className={styles.statusChips}>
        <Chip selected>Todas as etapas</Chip>
      </div>
    );
  }
  const visible = etapas.slice(0, 2);
  const hidden = etapas.slice(2);
  const overflow = hidden.length;
  const tooltipText = hidden.map((id) => getEtapaLabel(id)).join(' · ');
  return (
    <div className={styles.statusChips}>
      {visible.map((id) => (
        <Chip key={id} selected>
          {getEtapaLabel(id)}
        </Chip>
      ))}
      {overflow > 0 && (
        /* arrow + alignEnd · ancora a borda direita do tooltip à borda
           direita do chip · estende SÓ pra esquerda · evita clipping pelo
           overflow:hidden do .tableCard (chip fica perto da borda direita). */
        <Tooltip text={tooltipText} side="top" arrow arrowAlign="end">
          <span className={styles.overflowChipWrap}>
            <Chip selected>{`+${overflow}`}</Chip>
          </span>
        </Tooltip>
      )}
    </div>
  );
}
