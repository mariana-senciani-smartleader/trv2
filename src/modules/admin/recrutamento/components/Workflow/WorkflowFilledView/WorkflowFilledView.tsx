import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import { Button, Icon } from '@smartleader/ui';
import type { Workflow, WorkflowStage } from '../../../data/workflows';
import { NewStageModal } from '../NewStageModal/NewStageModal';
import { WorkflowStageCard } from './WorkflowStageCard';
import styles from './WorkflowFilledView.module.css';

export interface WorkflowFilledViewProps {
  workflow: Workflow;
  /** Reordena o miolo · recebe os ids das etapas não-fixas na nova ordem. */
  onReorder: (orderedMiddleIds: string[]) => void;
  /** Dropdown "Ações" · abre o modal de editar título do workflow. */
  onEditTitle: () => void;
  /** Dropdown "Ações" · abre o modal de importar template (substitui o workflow). */
  onImportTemplate: () => void;
  /** Dropdown "Ações" · abre o modal de configuração de notificações. */
  onNotifications: () => void;
  /** Adiciona uma nova etapa ao miolo. */
  onAddStage: (stage: WorkflowStage) => void;
  /** Atualiza uma etapa existente (edição). */
  onUpdateStage: (stage: WorkflowStage) => void;
  /** Remove uma etapa do miolo. */
  onRemoveStage: (stageId: string) => void;
}

/* Etapa sortable (miolo) · wrapper dnd-kit · drag handle ativa o arrasto,
   resto do card não. O próprio card se move durante o drag (semi-transparente
   + sombra elevada · mesmo comportamento dos tópicos do roteiro · sem
   DragOverlay). */
function SortableStageCard({
  stage,
  onOpenMenu,
}: {
  stage: WorkflowStage;
  onOpenMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: stage.id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : undefined,
    zIndex: isDragging ? 1 : undefined,
    position: 'relative',
  };

  const handle = (
    <button
      type="button"
      className={styles.dragHandle}
      aria-label={`Reordenar ${stage.title}`}
      {...attributes}
      {...listeners}
    >
      <Icon name="dots-grid" size={20} />
    </button>
  );

  return (
    <WorkflowStageCard
      ref={setNodeRef}
      stage={stage}
      dragHandle={handle}
      dragging={isDragging}
      style={style}
      onOpenMenu={onOpenMenu}
    />
  );
}

/* Tela do workflow preenchido (Figma 57-10229) · nome + etapas. Triagem
   (primeira) e Aprovados (última) são fixas. As do meio reordenam via
   drag-and-drop (@dnd-kit · FLIP suave · o card se move semi-transparente
   com sombra, sem DragOverlay · mesmo comportamento dos tópicos). */
export function WorkflowFilledView({
  workflow,
  onReorder,
  onEditTitle,
  onImportTemplate,
  onNotifications,
  onAddStage,
  onUpdateStage,
  onRemoveStage,
}: WorkflowFilledViewProps) {
  const [newStageOpen, setNewStageOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<WorkflowStage | null>(null);
  const [menuStageId, setMenuStageId] = useState<string | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(
    null,
  );
  const [acoesOpen, setAcoesOpen] = useState(false);
  const [acoesCoords, setAcoesCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const stages = workflow.stages;
  const firstStage = stages[0];
  const lastStage = stages[stages.length - 1];
  const middleStages = useMemo(() => stages.filter((s) => !s.fixed), [stages]);
  const middleIds = useMemo(() => middleStages.map((s) => s.id), [middleStages]);

  /* Menu 3-pontos · fecha em Escape / scroll / resize / click-fora. */
  useEffect(() => {
    if (!menuStageId) return;
    function close() {
      setMenuStageId(null);
      setMenuCoords(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    const id = window.setTimeout(() => document.addEventListener('click', close), 0);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [menuStageId]);

  /* Dropdown "Ações" · fecha em Escape / scroll / resize / click-fora. */
  useEffect(() => {
    if (!acoesOpen) return;
    function close() {
      setAcoesOpen(false);
      setAcoesCoords(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    const id = window.setTimeout(() => document.addEventListener('click', close), 0);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [acoesOpen]);

  function closeMenu() {
    setMenuStageId(null);
    setMenuCoords(null);
  }

  function closeAcoes() {
    setAcoesOpen(false);
    setAcoesCoords(null);
  }

  function openAcoes(e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const MENU_W = 248;
    setAcoesCoords({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_W) });
    setAcoesOpen(true);
  }

  function closeModal() {
    setNewStageOpen(false);
    setEditingStage(null);
  }

  function openMenu(stage: WorkflowStage, e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const MENU_W = 184;
    setMenuCoords({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_W) });
    setMenuStageId(stage.id);
  }

  function handleEditFromMenu() {
    const stage = stages.find((s) => s.id === menuStageId) ?? null;
    closeMenu();
    if (stage) setEditingStage(stage);
  }

  function handleDeleteFromMenu() {
    if (menuStageId) onRemoveStage(menuStageId);
    closeMenu();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = middleIds.indexOf(String(active.id));
    const newIndex = middleIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    onReorder(arrayMove(middleIds, oldIndex, newIndex));
  }

  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <div className={styles.headerText}>
          <h2 className={styles.title}>{workflow.name}</h2>
          <p className={styles.subtitle}>
            Adicione e configure as etapas do processo seletivo
          </p>
        </div>
        <Button
          variant="secondary"
          iconTrailing={<Icon name="chevron-down" size={20} />}
          onClick={openAcoes}
          aria-haspopup="menu"
          aria-expanded={acoesOpen}
        >
          Ações
        </Button>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={handleDragEnd}
      >
        <div className={styles.list}>
          {/* Triagem · fixa (primeira). */}
          {firstStage?.fixed && <WorkflowStageCard stage={firstStage} />}

          <SortableContext items={middleIds} strategy={verticalListSortingStrategy}>
            {middleStages.map((s) => (
              <SortableStageCard
                key={s.id}
                stage={s}
                onOpenMenu={(e) => openMenu(s, e)}
              />
            ))}
          </SortableContext>

          {/* + Adicionar nova etapa · abre o modal Nova etapa. */}
          <button
            type="button"
            className={styles.addStepBtn}
            onClick={() => setNewStageOpen(true)}
          >
            <Icon name="plus" size={20} />
            Adicionar nova etapa
          </button>

          {/* Aprovados · fixa (última). */}
          {lastStage?.fixed && lastStage !== firstStage && (
            <WorkflowStageCard stage={lastStage} />
          )}
        </div>
      </DndContext>

      <NewStageModal
        open={newStageOpen || editingStage != null}
        editingStage={editingStage}
        onClose={closeModal}
        onConfirm={(stage) => {
          if (editingStage) onUpdateStage(stage);
          else onAddStage(stage);
          closeModal();
        }}
      />

      {/* Menu 3-pontos · portalizado (escapa do scroll/transform do step). */}
      {menuStageId &&
        menuCoords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={styles.menu}
            style={{ top: menuCoords.top, left: menuCoords.left }}
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={handleEditFromMenu}
            >
              <Icon name="edit-01" size={16} aria-hidden="true" />
              Editar
            </button>
            <button
              type="button"
              role="menuitem"
              className={`${styles.menuItem} ${styles.menuItemDanger}`}
              onClick={handleDeleteFromMenu}
            >
              <Icon name="trash-01" size={16} aria-hidden="true" />
              Excluir
            </button>
          </div>,
          document.body,
        )}

      {/* Dropdown "Ações" · portalizado (escapa do scroll/transform do step). */}
      {acoesOpen &&
        acoesCoords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={styles.menu}
            style={{ top: acoesCoords.top, left: acoesCoords.left }}
            role="menu"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={() => {
                closeAcoes();
                onEditTitle();
              }}
            >
              <Icon name="edit-01" size={16} aria-hidden="true" />
              Editar título do workflow
            </button>
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={() => {
                closeAcoes();
                onImportTemplate();
              }}
            >
              <Icon name="upload-01" size={16} aria-hidden="true" />
              Importar template
            </button>
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={() => {
                closeAcoes();
                onNotifications();
              }}
            >
              <Icon name="bell-01" size={16} aria-hidden="true" />
              Notificações
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
