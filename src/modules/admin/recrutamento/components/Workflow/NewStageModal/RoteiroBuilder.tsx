import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
} from 'react';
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
import { Badge, Button, Icon, Input } from '@smartleader/ui';
import type { RoteiroQuestion, RoteiroTopic } from '../../../data/workflows';
import styles from './RoteiroBuilder.module.css';

/* Não exportado · usado só aqui. Manter como função de módulo (não componente)
   evita quebrar Fast Refresh deste arquivo. */
function makeRoteiroId() {
  return `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/* Conta só perguntas com texto · perguntas vazias (linha recém-criada) não
   entram no contador (badge + card do tópico). */
function countQuestions(t: RoteiroTopic) {
  return t.questions.filter((q) => q.text.trim().length > 0).length;
}

function perguntasLabel(n: number) {
  return `${n} pergunta${n === 1 ? '' : 's'}`;
}

/* ─── Card de tópico (presentacional) ───────────────────────── */

interface TopicCardProps {
  number: number;
  title: string;
  questionCount: number;
  selected: boolean;
  editing: boolean;
  editValue: string;
  dragging?: boolean;
  style?: CSSProperties;
  handleProps?: Record<string, unknown>;
  onSelect: () => void;
  onOpenMenu: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onEditChange: (v: string) => void;
  onEditCommit: () => void;
  onEditCancel: () => void;
}

const TopicCard = forwardRef<HTMLDivElement, TopicCardProps>(function TopicCard(
  {
    number,
    title,
    questionCount,
    selected,
    editing,
    editValue,
    dragging,
    style,
    handleProps,
    onSelect,
    onOpenMenu,
    onEditChange,
    onEditCommit,
    onEditCancel,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`${styles.topicCard} ${dragging ? styles.topicCardDragging : ''}`}
      data-selected={selected || undefined}
      style={style}
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.dragHandle}`}
        aria-label={`Reordenar ${title}`}
        onClick={(e) => e.stopPropagation()}
        {...handleProps}
      >
        <Icon name="menu-01" size={16} />
      </button>

      <div className={styles.topicTextInfos}>
        <span className={styles.numberBadge} data-selected={selected || undefined}>
          {number}
        </span>
        {editing ? (
          <Input
            id="roteiro-topic-edit"
            value={editValue}
            autoFocus
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => onEditChange(e.target.value)}
            onBlur={onEditCommit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onEditCommit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onEditCancel();
              }
            }}
          />
        ) : (
          <span className={styles.topicText}>
            <span className={styles.topicTitle}>{title}</span>
            <span className={styles.topicCount}>{perguntasLabel(questionCount)}</span>
          </span>
        )}
      </div>

      {!editing && (
        <button
          type="button"
          className={styles.iconBtn}
          aria-label={`Opções de ${title}`}
          onClick={onOpenMenu}
        >
          <Icon name="dots-vertical" size={16} />
        </button>
      )}
    </div>
  );
});

interface SortableTopicCardProps extends Omit<TopicCardProps, 'handleProps' | 'style' | 'dragging'> {
  id: string;
}

function SortableTopicCard({ id, ...rest }: SortableTopicCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : undefined,
    zIndex: isDragging ? 1 : undefined,
    position: 'relative',
  };

  return (
    <TopicCard
      ref={setNodeRef}
      style={style}
      dragging={isDragging}
      handleProps={{ ...attributes, ...listeners }}
      {...rest}
    />
  );
}

/* ─── Linha de pergunta (presentacional) ────────────────────── */

interface QuestionRowProps {
  inputId: string;
  value: string;
  autoFocusInput?: boolean;
  dragging?: boolean;
  style?: CSSProperties;
  handleProps?: Record<string, unknown>;
  onChange: (v: string) => void;
  onDelete: () => void;
  onEnter: () => void;
}

const QuestionRow = forwardRef<HTMLDivElement, QuestionRowProps>(function QuestionRow(
  { inputId, value, autoFocusInput, dragging, style, handleProps, onChange, onDelete, onEnter },
  ref,
) {
  return (
    <div
      ref={ref}
      className={`${styles.questionRow} ${dragging ? styles.questionRowDragging : ''}`}
      style={style}
    >
      <button
        type="button"
        className={`${styles.iconBtn} ${styles.dragHandle}`}
        aria-label="Reordenar pergunta"
        {...handleProps}
      >
        <Icon name="menu-01" size={16} />
      </button>

      <div className={styles.questionInputWrap}>
        <Input
          id={inputId}
          value={value}
          autoFocus={autoFocusInput}
          placeholder="Escreva sua pergunta..."
          iconLeading={<Icon name="message-circle-02" size={20} />}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            /* Enter cria a próxima pergunta (input vazio focado) sem precisar
               clicar em "Nova pergunta". Só dispara se a atual tem texto. */
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              if (value.trim()) onEnter();
            }
          }}
        />
      </div>

      <button
        type="button"
        className={styles.trashBtn}
        aria-label="Excluir pergunta"
        onClick={onDelete}
      >
        <Icon name="trash-03" size={20} />
      </button>
    </div>
  );
});

interface SortableQuestionRowProps extends Omit<QuestionRowProps, 'handleProps' | 'style' | 'dragging'> {
  id: string;
}

function SortableQuestionRow({ id, ...rest }: SortableQuestionRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : undefined,
    zIndex: isDragging ? 1 : undefined,
    position: 'relative',
  };

  return (
    <QuestionRow
      ref={setNodeRef}
      style={style}
      dragging={isDragging}
      handleProps={{ ...attributes, ...listeners }}
      {...rest}
    />
  );
}

/* ─── RoteiroBuilder ────────────────────────────────────────── */

export interface RoteiroBuilderProps {
  topics: RoteiroTopic[];
  setTopics: Dispatch<SetStateAction<RoteiroTopic[]>>;
}

export function RoteiroBuilder({ topics, setTopics }: RoteiroBuilderProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [menuTopicId, setMenuTopicId] = useState<string | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(null);
  const [lastAddedQuestionId, setLastAddedQuestionId] = useState<string | null>(null);

  const addInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const topicIds = useMemo(() => topics.map((t) => t.id), [topics]);
  const selectedTopic = topics.find((t) => t.id === selectedId) ?? null;
  const questionIds = useMemo(
    () => (selectedTopic ? selectedTopic.questions.map((q) => q.id) : []),
    [selectedTopic],
  );

  /* ─── Menu 3-pontos · listeners de fechar ─── */
  useEffect(() => {
    if (!menuTopicId) return;
    function close() {
      setMenuTopicId(null);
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
  }, [menuTopicId]);

  function closeMenu() {
    setMenuTopicId(null);
    setMenuCoords(null);
  }

  /* ─── Tópicos ─── */
  function startAdding() {
    setIsAdding(true);
    setDraft('');
    requestAnimationFrame(() => addInputRef.current?.focus());
  }

  function commitDraft() {
    const title = draft.trim();
    if (!title) {
      setIsAdding(false);
      setDraft('');
      return;
    }
    const topic: RoteiroTopic = { id: makeRoteiroId(), title, questions: [] };
    setTopics((prev) => [...prev, topic]);
    setSelectedId(topic.id);
    setDraft('');
    requestAnimationFrame(() => addInputRef.current?.focus());
  }

  function selectTopic(id: string) {
    setSelectedId(id);
    setIsAdding(false);
    setLastAddedQuestionId(null);
    closeMenu();
  }

  function handleTopicDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = topicIds.indexOf(String(active.id));
    const newIndex = topicIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    setTopics((prev) => arrayMove(prev, oldIndex, newIndex));
  }

  function openMenu(topicId: string, e: React.MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const MENU_W = 184;
    setMenuCoords({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_W) });
    setMenuTopicId(topicId);
  }

  function startEditing(topicId: string) {
    const t = topics.find((x) => x.id === topicId);
    if (!t) return;
    setEditingId(topicId);
    setEditDraft(t.title);
    closeMenu();
  }

  function commitEditing() {
    if (!editingId) return;
    const title = editDraft.trim();
    if (title) {
      setTopics((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, title } : t)),
      );
    }
    setEditingId(null);
    setEditDraft('');
  }

  function cancelEditing() {
    setEditingId(null);
    setEditDraft('');
  }

  function deleteTopic(topicId: string) {
    setTopics((prev) => prev.filter((t) => t.id !== topicId));
    setSelectedId((prev) => (prev === topicId ? null : prev));
    if (editingId === topicId) cancelEditing();
    closeMenu();
  }

  /* ─── Perguntas (do tópico selecionado) ─── */
  function addQuestion() {
    if (!selectedId) return;
    const q: RoteiroQuestion = { id: makeRoteiroId(), text: '' };
    setTopics((prev) =>
      prev.map((t) =>
        t.id === selectedId ? { ...t, questions: [...t.questions, q] } : t,
      ),
    );
    setLastAddedQuestionId(q.id);
  }

  function updateQuestion(qId: string, text: string) {
    if (!selectedId) return;
    setTopics((prev) =>
      prev.map((t) =>
        t.id === selectedId
          ? { ...t, questions: t.questions.map((q) => (q.id === qId ? { ...q, text } : q)) }
          : t,
      ),
    );
  }

  function deleteQuestion(qId: string) {
    if (!selectedId) return;
    setTopics((prev) =>
      prev.map((t) =>
        t.id === selectedId
          ? { ...t, questions: t.questions.filter((q) => q.id !== qId) }
          : t,
      ),
    );
  }

  function handleQuestionDragEnd(event: DragEndEvent) {
    if (!selectedId) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setTopics((prev) =>
      prev.map((t) => {
        if (t.id !== selectedId) return t;
        const ids = t.questions.map((q) => q.id);
        const oldIndex = ids.indexOf(String(active.id));
        const newIndex = ids.indexOf(String(over.id));
        if (oldIndex === -1 || newIndex === -1) return t;
        return { ...t, questions: arrayMove(t.questions, oldIndex, newIndex) };
      }),
    );
  }

  const hasTopics = topics.length > 0;

  return (
    <div className={styles.root}>
      <span className={styles.roteiroTitle}>Roteiro</span>
      <div className={styles.builder}>
      {/* ─── Coluna · Tópicos ─── */}
      <div className={`${styles.column} ${styles.columnTopics}`}>
        <span className={styles.columnTitle}>Tópicos</span>

        {!hasTopics && !isAdding ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyContent}>
              <span className={styles.featuredIcon} aria-hidden="true">
                <Icon name="search-lg" size={24} />
              </span>
              <div className={styles.emptyText}>
                <p className={styles.emptyTitle}>Nenhum tópico adicionado</p>
                <p className={styles.emptySub}>
                  Clique no botão abaixo para criar um tópico para o roteiro
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              iconLeading={<Icon name="plus" size={20} />}
              onClick={startAdding}
            >
              Novo tópico
            </Button>
          </div>
        ) : (
          <div className={styles.topicContent}>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis, restrictToParentElement]}
              onDragEnd={handleTopicDragEnd}
            >
              <SortableContext items={topicIds} strategy={verticalListSortingStrategy}>
                <div className={styles.topicList}>
                  {topics.map((t, i) => (
                    <SortableTopicCard
                      key={t.id}
                      id={t.id}
                      number={i + 1}
                      title={t.title}
                      questionCount={countQuestions(t)}
                      selected={selectedId === t.id}
                      editing={editingId === t.id}
                      editValue={editDraft}
                      onSelect={() => selectTopic(t.id)}
                      onOpenMenu={(e) => openMenu(t.id, e)}
                      onEditChange={setEditDraft}
                      onEditCommit={commitEditing}
                      onEditCancel={cancelEditing}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {isAdding && (
              <Input
                ref={addInputRef}
                id="roteiro-topic-draft"
                value={draft}
                placeholder="Dê um título ao tópico..."
                hint="Enter ↵ para criar o tópico"
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitDraft();
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setIsAdding(false);
                    setDraft('');
                  }
                }}
              />
            )}

            <Button
              variant="secondary"
              size="sm"
              className={styles.novoBtnFull}
              iconLeading={<Icon name="plus" size={20} />}
              onClick={() => {
                /* Se há um rascunho digitado mas não comitado (sem Enter),
                   salva ele primeiro · commitDraft re-foca um input vazio
                   pro próximo. Senão, só abre o input. */
                if (isAdding && draft.trim()) commitDraft();
                else startAdding();
              }}
            >
              Novo tópico
            </Button>
          </div>
        )}
      </div>

      {/* ─── Coluna · Perguntas ─── */}
      <div className={`${styles.column} ${styles.columnQuestions}`}>
        {selectedTopic ? (
          <>
            <div className={styles.qHeader}>
              <span className={styles.qHeaderTitle}>
                Perguntas - {selectedTopic.title}
              </span>
              <Badge color="brand" size="sm">
                {perguntasLabel(countQuestions(selectedTopic))}
              </Badge>
            </div>
            <div className={styles.qDivider} aria-hidden="true" />

            {selectedTopic.questions.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyContent}>
                  <span className={styles.featuredIcon} aria-hidden="true">
                    <Icon name="search-lg" size={24} />
                  </span>
                  <div className={styles.emptyText}>
                    <p className={styles.emptyTitle}>Nenhuma pergunta adicionada</p>
                    <p className={styles.emptySub}>
                      Adicione uma pergunta referente a este tópico no botão abaixo
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  iconLeading={<Icon name="plus" size={20} />}
                  onClick={addQuestion}
                >
                  Nova pergunta
                </Button>
              </div>
            ) : (
              <>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                  onDragEnd={handleQuestionDragEnd}
                >
                  <SortableContext
                    items={questionIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className={styles.questionList}>
                      {selectedTopic.questions.map((q) => (
                        <SortableQuestionRow
                          key={q.id}
                          id={q.id}
                          inputId={`roteiro-question-${q.id}`}
                          value={q.text}
                          autoFocusInput={q.id === lastAddedQuestionId}
                          onChange={(text) => updateQuestion(q.id, text)}
                          onDelete={() => deleteQuestion(q.id)}
                          onEnter={addQuestion}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>

                <Button
                  variant="secondary"
                  size="sm"
                  className={styles.novaPerguntaBtn}
                  iconLeading={<Icon name="plus" size={20} />}
                  onClick={addQuestion}
                >
                  Nova pergunta
                </Button>
              </>
            )}
          </>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyContent}>
              <span className={styles.featuredIcon} aria-hidden="true">
                <Icon name="info-circle" size={24} />
              </span>
              <div className={styles.emptyText}>
                <p className={styles.emptyTitle}>
                  Adicione um tópico ao lado para criar as perguntas
                </p>
                <p className={styles.emptySub}>
                  Ao criar um tópico, você poderá vincular perguntas ao mesmo
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Menu 3-pontos · portalizado (escapa do overflow da coluna). */}
      {menuTopicId &&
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
              onClick={() => startEditing(menuTopicId)}
            >
              <Icon name="edit-01" size={16} aria-hidden="true" />
              Editar nome
            </button>
            <button
              type="button"
              role="menuitem"
              className={`${styles.menuItem} ${styles.menuItemDanger}`}
              onClick={() => deleteTopic(menuTopicId)}
            >
              <Icon name="trash-01" size={16} aria-hidden="true" />
              Excluir
            </button>
          </div>,
          document.body,
        )}
      </div>
    </div>
  );
}
