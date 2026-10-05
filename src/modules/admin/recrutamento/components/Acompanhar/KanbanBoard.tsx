import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Button, Checkbox, Icon, Modal } from '@smartleader/ui';
import { type Candidate, candidateColumnId } from '../../data/candidates';
import {
  KANBAN_COLUMNS,
  APROVADOS_COLUMN_ID,
  getColumnLabel,
} from '../../data/tracking-stages';
import { useDismissable } from '../../hooks/useDismissable';
import { KanbanCard } from './KanbanCard';
import styles from './KanbanBoard.module.css';

const MENU_WIDTH = 232;

export type KanbanRowAction =
  | 'move'
  | 'disqualify'
  | 'favorite'
  | 'add-referral'
  | 'remove-referral';

export interface KanbanBoardProps {
  /** Candidatos já filtrados pela busca. */
  candidates: Candidate[];
  selectedIds: Set<string>;
  onToggleCard: (id: string) => void;
  /** Seleciona/desseleciona vários (select-all por coluna). */
  onSelectMany: (ids: string[], select: boolean) => void;
  /** Kebab do card · move próxima etapa / desqualificar. */
  onRowAction: (action: KanbanRowAction, id: string) => void;
  /** Confirmação de drag · move o candidato pra coluna alvo. */
  onMoveToColumn: (id: string, columnId: string) => void;
  /** Click no card abre o drawer do candidato. */
  onOpenCandidate: (id: string) => void;
  /** Candidato aberto no drawer · card ganha borda brand de destaque. */
  activeCandidateId?: string | null;
}

/* Indicador circular de progresso da coluna (Figma · glifo de pie por etapa).
   Cores brand · Aprovados vira um círculo verde (success) com check branco. */
function ColumnPie({ ratio, approved }: { ratio: number; approved?: boolean }) {
  if (approved) {
    return (
      <span className={styles.pieApproved} aria-hidden="true">
        <Icon name="check" size={12} color="var(--sl-color-white)" />
      </span>
    );
  }
  const deg = Math.max(0, Math.min(360, Math.round(ratio * 360)));
  return (
    <span
      className={styles.pie}
      aria-hidden="true"
      style={{
        background: `conic-gradient(var(--sl-brand-600) ${deg}deg, var(--sl-brand-100) ${deg}deg)`,
      }}
    />
  );
}

/* Wrapper draggable · os listeners do dnd ficam aqui (não no KanbanCard, que é
   presentacional). Controles internos (checkbox/kebab) dão stopPropagation no
   pointerdown pra não iniciar o drag. */
function DraggableCard({
  candidate,
  selected,
  active,
  menuActive,
  onToggleSelect,
  onOpenMenu,
  onToggleFavorite,
  onOpenCandidate,
}: {
  candidate: Candidate;
  selected: boolean;
  active: boolean;
  menuActive: boolean;
  onToggleSelect: (id: string) => void;
  onOpenMenu: (id: string, e: ReactMouseEvent<HTMLButtonElement>) => void;
  onToggleFavorite: (id: string) => void;
  onOpenCandidate: (id: string) => void;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: candidate.id,
  });
  /* Com DragOverlay, a origem NÃO recebe transform (senão o card invisível "voa"
     com o cursor e infla o scroll da coluna) · fica no lugar, invisível,
     reservando o slot até o drop. */
  const style: CSSProperties = {
    opacity: isDragging ? 0 : undefined,
  };
  return (
    <div ref={setNodeRef} className={styles.cardDrag} style={style} {...attributes} {...listeners}>
      <KanbanCard
        candidate={candidate}
        selected={selected}
        active={active}
        menuActive={menuActive}
        onToggleSelect={onToggleSelect}
        onOpenMenu={onOpenMenu}
        onToggleFavorite={onToggleFavorite}
        onOpenCandidate={onOpenCandidate}
      />
    </div>
  );
}

function DroppableColumn({
  columnId,
  label,
  ratio,
  cards,
  selectedIds,
  menuCardId,
  activeCandidateId,
  onToggleCard,
  onSelectMany,
  onOpenMenu,
  onToggleFavorite,
  onOpenCandidate,
}: {
  columnId: string;
  label: string;
  ratio: number;
  cards: Candidate[];
  selectedIds: Set<string>;
  menuCardId: string | null;
  activeCandidateId: string | null;
  onToggleCard: (id: string) => void;
  onSelectMany: (ids: string[], select: boolean) => void;
  onOpenMenu: (id: string, e: ReactMouseEvent<HTMLButtonElement>) => void;
  onToggleFavorite: (id: string) => void;
  onOpenCandidate: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });
  const ids = cards.map((c) => c.id);
  const allSelected = ids.length > 0 && ids.every((id) => selectedIds.has(id));
  const someSelected = ids.some((id) => selectedIds.has(id)) && !allSelected;

  return (
    <div ref={setNodeRef} className={styles.column} data-over={isOver || undefined}>
      <div className={styles.colHeader}>
        <Checkbox
          checked={allSelected}
          indeterminate={someSelected}
          onChange={(checked) => onSelectMany(ids, checked)}
          aria-label={`Selecionar todos os candidatos da etapa ${label}`}
        />
        <ColumnPie ratio={ratio} approved={columnId === APROVADOS_COLUMN_ID} />
        <span className={styles.colName}>{label}</span>
        <span className={styles.countTag}>{cards.length}</span>
      </div>
      <div className={styles.colList}>
        {cards.length === 0 ? (
          <div className={styles.colEmpty}>Nenhum candidato</div>
        ) : (
          cards.map((c) => (
            <DraggableCard
              key={c.id}
              candidate={c}
              selected={selectedIds.has(c.id)}
              active={activeCandidateId === c.id}
              menuActive={menuCardId === c.id}
              onToggleSelect={onToggleCard}
              onOpenMenu={onOpenMenu}
              onToggleFavorite={onToggleFavorite}
              onOpenCandidate={onOpenCandidate}
            />
          ))
        )}
      </div>
    </div>
  );
}

/* Board Kanban (Figma 175-25835 / 180-25760) · 7 colunas (6 etapas +
   Aprovados). Cards arrastáveis entre colunas (@dnd-kit) · soltar abre modal de
   confirmação. Kebab com as mesmas ações da tabela (mover/desqualificar).
   Desqualificados saem do board. */
export function KanbanBoard({
  candidates,
  selectedIds,
  onToggleCard,
  onSelectMany,
  onRowAction,
  onMoveToColumn,
  onOpenCandidate,
  activeCandidateId,
}: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingMove, setPendingMove] = useState<{ id: string; columnId: string } | null>(null);

  const [menuCardId, setMenuCardId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenuCardId(null);
    setMenuPos(null);
  }, []);

  useDismissable(menuPanelRef, anchorRef, menuCardId !== null, closeMenu);

  useEffect(() => {
    if (menuCardId === null) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_WIDTH) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [menuCardId]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const byColumn = useMemo(() => {
    const map: Record<string, Candidate[]> = {};
    for (const col of KANBAN_COLUMNS) map[col.id] = [];
    for (const c of candidates) {
      const col = candidateColumnId(c);
      if (col && map[col]) map[col].push(c);
    }
    return map;
  }, [candidates]);

  const activeCandidate = activeId
    ? candidates.find((c) => c.id === activeId) ?? null
    : null;

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
    closeMenu();
  }

  function handleDragEnd(e: DragEndEvent) {
    const id = String(e.active.id);
    setActiveId(null);
    const overId = e.over ? String(e.over.id) : null;
    if (!overId) return;
    const cand = candidates.find((c) => c.id === id);
    if (!cand) return;
    if (overId === candidateColumnId(cand)) return; // mesma coluna · no-op
    setPendingMove({ id, columnId: overId });
  }

  function openMenu(id: string, e: ReactMouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (menuCardId === id) {
      closeMenu();
      return;
    }
    anchorRef.current = e.currentTarget;
    setMenuCardId(id);
  }

  function handleMenuAction(action: KanbanRowAction) {
    if (!menuCardId) return;
    const id = menuCardId;
    closeMenu();
    onRowAction(action, id);
  }

  const menuCandidate = menuCardId
    ? candidates.find((c) => c.id === menuCardId) ?? null
    : null;

  const pendingCandidate = pendingMove
    ? candidates.find((c) => c.id === pendingMove.id) ?? null
    : null;

  function confirmMove() {
    if (pendingMove) onMoveToColumn(pendingMove.id, pendingMove.columnId);
    setPendingMove(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.board}>
        {KANBAN_COLUMNS.map((col, i) => (
          <DroppableColumn
            key={col.id}
            columnId={col.id}
            label={col.label}
            ratio={(i + 1) / KANBAN_COLUMNS.length}
            cards={byColumn[col.id] ?? []}
            selectedIds={selectedIds}
            menuCardId={menuCardId}
            onToggleCard={onToggleCard}
            onSelectMany={onSelectMany}
            onOpenMenu={openMenu}
            onToggleFavorite={(id) => onRowAction('favorite', id)}
            onOpenCandidate={onOpenCandidate}
            activeCandidateId={activeCandidateId ?? null}
          />
        ))}
      </div>

      <DragOverlay>
        {activeCandidate ? (
          <KanbanCard candidate={activeCandidate} selected={selectedIds.has(activeCandidate.id)} dragging />
        ) : null}
      </DragOverlay>

      {/* Confirmação de mover entre colunas. */}
      <Modal
        open={pendingMove !== null}
        onClose={() => setPendingMove(null)}
        title="Mover candidato?"
        subtitle={
          pendingCandidate && pendingMove
            ? `Deseja mover ${pendingCandidate.name} para a etapa "${getColumnLabel(pendingMove.columnId)}"?`
            : ''
        }
        size="sm"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPendingMove(null)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              iconLeading={<Icon name="flip-forward" size={16} />}
              onClick={confirmMove}
            >
              Mover
            </Button>
          </>
        }
      />

      {/* Kebab portalizado · escapa do overflow do board. */}
      {menuCardId &&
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
                onClick={() =>
                  handleMenuAction(menuCandidate?.referral ? 'remove-referral' : 'add-referral')
                }
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name={menuCandidate?.referral ? 'user-x-01' : 'user-plus-01'} size={18} />
                </span>
                {menuCandidate?.referral ? 'Remover indicação' : 'Adicionar indicação'}
              </button>
            </div>
            <div className={styles.divider} role="separator" />
            <div className={styles.options}>
              <button
                type="button"
                className={styles.option}
                data-destructive="true"
                role="menuitem"
                onClick={() => handleMenuAction('disqualify')}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="x-circle" size={18} />
                </span>
                Desqualificar
              </button>
            </div>
          </div>,
          document.body,
        )}
    </DndContext>
  );
}
