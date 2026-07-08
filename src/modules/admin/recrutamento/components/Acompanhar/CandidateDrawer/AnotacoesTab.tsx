import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Button, Checkbox, Icon, Input, Modal } from '@smartleader/ui';
import type { Candidate } from '../../../data/candidates';
import { TRACKING_STAGES } from '../../../data/tracking-stages';
import {
  type CandidateNote,
  buildCandidateNotes,
  formatNoteDateTime,
  noteExcerpt,
  makeNoteId,
} from '../../../data/candidate-notes';
import { useDismissable } from '../../../hooks/useDismissable';
import { NoteModal } from './NoteModal';
import styles from './AnotacoesTab.module.css';

const STAGE_LABELS: Record<string, string> = Object.fromEntries(
  TRACKING_STAGES.map((s) => [s.id, s.label]),
);
const MENU_WIDTH = 160;
const FILTER_WIDTH = 240;

function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function nowIso(): string {
  const dt = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}T${p(dt.getHours())}:${p(dt.getMinutes())}`;
}

interface NoteCardProps {
  note: CandidateNote;
  menuActive: boolean;
  onOpen: () => void;
  onOpenMenu: (e: ReactMouseEvent<HTMLButtonElement>) => void;
}

/* Card de anotação · clicável (abre o modal de ver/editar) · 3-pontos só Excluir. */
function NoteCard({ note, menuActive, onOpen, onOpenMenu }: NoteCardProps) {
  return (
    <div
      className={styles.card}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className={styles.cardHead}>
        <span className={styles.cardAuthor}>
          <Avatar
            size="sm"
            src={note.authorAvatarUrl}
            initials={initialsOf(note.authorName)}
            color={note.authorColor}
            alt={note.authorName}
          />
          <span className={styles.authorInfo}>
            <span className={styles.authorName}>{note.authorName}</span>
            <span className={styles.cardDate}>{formatNoteDateTime(note.updatedAt)}</span>
          </span>
        </span>
        <button
          type="button"
          className={styles.kebab}
          data-active={menuActive || undefined}
          onClick={(e) => {
            e.stopPropagation();
            onOpenMenu(e);
          }}
          aria-haspopup="menu"
          aria-expanded={menuActive}
          aria-label={`Ações da anotação de ${note.authorName}`}
        >
          <Icon name="dots-horizontal" size={20} />
        </button>
      </div>
      <p className={styles.cardExcerpt}>{noteExcerpt(note.body)}</p>
      <span className={styles.stagePill}>{STAGE_LABELS[note.stageId] ?? note.stageId}</span>
    </div>
  );
}

export interface AnotacoesTabProps {
  candidate: Candidate;
}

/* Tab "Anotações" do drawer (Figma 171-7355) · lista de cards + modal de
   ver/editar (NoteModal) + confirmação de exclusão. Mock de sessão. */
export function AnotacoesTab({ candidate }: AnotacoesTabProps) {
  const [notes, setNotes] = useState<CandidateNote[]>(() => buildCandidateNotes(candidate));
  const [query, setQuery] = useState('');
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  /* Filtro por etapa · popover portalizado ancorado no botão "Filtros". */
  const [stageFilter, setStageFilter] = useState<Set<string>>(() => new Set());
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterPos, setFilterPos] = useState<{ top: number; left: number } | null>(null);
  const filterAnchorRef = useRef<HTMLElement | null>(null);
  const filterPanelRef = useRef<HTMLDivElement>(null);
  const closeFilter = useCallback(() => setFilterOpen(false), []);
  useDismissable(filterPanelRef, filterAnchorRef, filterOpen, closeFilter);

  /* Menu kebab portalizado (mesma receita da CandidatosTable). */
  const [menuNoteId, setMenuNoteId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenuNoteId(null);
    setMenuPos(null);
  }, []);
  useDismissable(menuRef, anchorRef, menuNoteId !== null, closeMenu);

  useEffect(() => {
    if (menuNoteId === null) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      setMenuPos({ top: r.bottom + 4, left: Math.max(8, r.right - MENU_WIDTH) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [menuNoteId]);

  useEffect(() => {
    if (!filterOpen) return;
    function update() {
      const node = filterAnchorRef.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      setFilterPos({ top: r.bottom + 6, left: Math.max(8, r.right - FILTER_WIDTH) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [filterOpen]);

  function openMenu(id: string, e: ReactMouseEvent<HTMLButtonElement>) {
    if (menuNoteId === id) {
      closeMenu();
      return;
    }
    anchorRef.current = e.currentTarget;
    setMenuNoteId(id);
  }

  function toggleFilter(e: ReactMouseEvent<HTMLButtonElement>) {
    if (filterOpen) {
      closeFilter();
      return;
    }
    filterAnchorRef.current = e.currentTarget;
    setFilterOpen(true);
  }

  function toggleStage(id: string) {
    setStageFilter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const q = query.trim().toLowerCase();
  const filtered = notes.filter((n) => {
    const matchesQuery =
      !q ||
      noteExcerpt(n.body).toLowerCase().includes(q) ||
      n.authorName.toLowerCase().includes(q);
    const matchesStage = stageFilter.size === 0 || stageFilter.has(n.stageId);
    return matchesQuery && matchesStage;
  });

  const openNote = notes.find((n) => n.id === openNoteId) ?? null;

  const currentStageId = TRACKING_STAGES.some((s) => s.id === candidate.stageId)
    ? candidate.stageId
    : TRACKING_STAGES[TRACKING_STAGES.length - 1].id;

  function createNote() {
    const id = makeNoteId();
    const ts = nowIso();
    const note: CandidateNote = {
      id,
      authorName: 'Você',
      authorColor: '#1570EF',
      stageId: currentStageId,
      createdAt: ts,
      updatedAt: ts,
      body: '',
    };
    setNotes((prev) => [note, ...prev]);
    setOpenNoteId(id);
  }

  function saveNote(id: string, body: string) {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, body, updatedAt: nowIso() } : n)));
    setOpenNoteId(null);
  }

  /* Ao fechar, descarta anotação nova deixada em branco. */
  function closeModal() {
    setNotes((prev) => prev.filter((n) => noteExcerpt(n.body).length > 0));
    setOpenNoteId(null);
  }

  function deleteNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    setConfirmDeleteId(null);
    if (openNoteId === id) setOpenNoteId(null);
  }

  return (
    <div className={styles.anotacoes}>
      <div className={styles.head}>
        <h3 className={styles.title}>Anotações</h3>
        <div className={styles.headActions}>
          <Button variant="secondary" size="sm" iconLeading={<Icon name="plus" size={18} />} onClick={createNote}>
            Nova anotação
          </Button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar..."
            iconLeading={<Icon name="search-md" size={20} />}
            aria-label="Pesquisar anotações"
          />
        </div>
        <Button
          variant="secondary"
          iconLeading={<Icon name="filter-funnel-02" size={20} />}
          onClick={toggleFilter}
          aria-haspopup="dialog"
          aria-expanded={filterOpen}
        >
          {stageFilter.size > 0 ? `Filtros · ${stageFilter.size}` : 'Filtros'}
        </Button>
      </div>

      {filtered.length === 0 ? (
        <span className={styles.emptyHint}>Nenhuma anotação encontrada.</span>
      ) : (
        <div className={styles.list}>
          {filtered.map((n) => (
            <NoteCard
              key={n.id}
              note={n}
              menuActive={menuNoteId === n.id}
              onOpen={() => setOpenNoteId(n.id)}
              onOpenMenu={(e) => openMenu(n.id, e)}
            />
          ))}
        </div>
      )}

      {menuNoteId !== null &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div ref={menuRef} className={styles.menu} style={{ top: menuPos.top, left: menuPos.left }} role="menu">
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              onClick={() => {
                const id = menuNoteId;
                closeMenu();
                setConfirmDeleteId(id);
              }}
            >
              <Icon name="trash-01" size={18} />
              Excluir
            </button>
          </div>,
          document.body,
        )}

      {filterOpen &&
        filterPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={filterPanelRef}
            className={styles.filterPopover}
            style={{ top: filterPos.top, left: filterPos.left, width: FILTER_WIDTH }}
            role="dialog"
            aria-label="Filtrar anotações por etapa"
          >
            <span className={styles.filterTitle}>Filtrar por etapa</span>
            {TRACKING_STAGES.map((s) => {
              const checked = stageFilter.has(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={styles.filterRow}
                  onClick={() => toggleStage(s.id)}
                  aria-pressed={checked}
                >
                  <span className={styles.filterCheck} aria-hidden="true">
                    <Checkbox checked={checked} onChange={() => {}} />
                  </span>
                  <span className={styles.filterRowLabel}>{s.label}</span>
                </button>
              );
            })}
            {stageFilter.size > 0 && (
              <button
                type="button"
                className={styles.filterClear}
                onClick={() => setStageFilter(new Set())}
              >
                Limpar filtros
              </button>
            )}
          </div>,
          document.body,
        )}

      <NoteModal
        note={openNote}
        onClose={closeModal}
        onSave={saveNote}
        onRequestDelete={(id) => setConfirmDeleteId(id)}
      />

      <Modal
        open={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        title="Excluir anotação?"
        subtitle="Essa ação não pode ser desfeita. A anotação será removida permanentemente."
        size="sm"
        featuredIcon={<Icon name="trash-01" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              onClick={() => {
                if (confirmDeleteId) deleteNote(confirmDeleteId);
              }}
            >
              Excluir
            </Button>
          </>
        }
      />
    </div>
  );
}
