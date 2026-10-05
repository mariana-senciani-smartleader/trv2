import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button, Checkbox, FileBadge, FileUpload, Icon, Modal, Tooltip, type UploadedFile } from '@smartleader/ui';
import type { Candidate } from '../../../data/candidates';
import {
  type CandidateFile,
  buildCandidateFiles,
  formatFileSize,
  formatFileDateTime,
  makeFileId,
} from '../../../data/candidate-files';
import { BulkActionPanel, type BulkAction } from '../../BulkActionPanel/BulkActionPanel';
import { useDismissable } from '../../../hooks/useDismissable';
import styles from './ArquivosTab.module.css';

const MENU_WIDTH = 200;
/* Duração da animação de "enviando" na tabela antes da linha assentar. */
const UPLOAD_SETTLE_MS = 1600;

function nowIso(): string {
  const dt = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}T${p(dt.getHours())}:${p(dt.getMinutes())}`;
}

export interface ArquivosTabProps {
  candidate: Candidate;
}

/* Tab "Arquivos" do drawer (Figma 171-8098) · tabela de arquivos (nome+tamanho
   com reticências + tooltip, último acesso, kebab baixar/excluir) + checkbox com
   ações em massa (baixar / excluir) via BulkActionPanel + upload de múltiplos
   arquivos via modal com o FileUpload do sml-ui. Linhas recém-enviadas mostram
   uma animação de carregamento até assentarem. Mock de sessão. */
export function ArquivosTab({ candidate }: ArquivosTabProps) {
  const [files, setFiles] = useState<CandidateFile[]>(() => buildCandidateFiles(candidate));
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);

  /* Modal de upload · `staged` = arquivos escolhidos no FileUpload ainda não
     commitados na tabela. */
  const [uploadOpen, setUploadOpen] = useState(false);
  const [staged, setStaged] = useState<UploadedFile[]>([]);

  /* Timers que viram as linhas recém-adicionadas de 'enviando' → assentadas.
     Guardados num ref pra serem limpos no unmount (troca de candidato fecha o
     tab) · sem setState em efeito. */
  const settleTimers = useRef<number[]>([]);
  useEffect(
    () => () => {
      settleTimers.current.forEach((t) => window.clearTimeout(t));
      settleTimers.current = [];
    },
    [],
  );

  /* Menu kebab portalizado (mesma receita da CandidatosTable). */
  const [menuFileId, setMenuFileId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenuFileId(null);
    setMenuPos(null);
  }, []);
  useDismissable(menuRef, anchorRef, menuFileId !== null, closeMenu);

  useEffect(() => {
    if (menuFileId === null) return;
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
  }, [menuFileId]);

  function openMenu(id: string, e: ReactMouseEvent<HTMLButtonElement>) {
    if (menuFileId === id) {
      closeMenu();
      return;
    }
    anchorRef.current = e.currentTarget;
    setMenuFileId(id);
  }

  /* Linhas em upload não são selecionáveis (ainda não são arquivos reais). */
  const selectableIds = files.filter((f) => !f.uploading).map((f) => f.id);
  const selectableCount = selectableIds.length;
  const selectedCount = selectedIds.size;
  const allSelected = selectableCount > 0 && selectedCount === selectableCount;
  const someSelected = selectedCount > 0 && !allSelected;

  function toggleRow(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function toggleAll() {
    setSelectedIds((prev) => (prev.size === selectableCount ? new Set() : new Set(selectableIds)));
  }
  function selectAll() {
    setSelectedIds(new Set(selectableIds));
  }
  function clearSelection() {
    setSelectedIds(new Set());
  }

  /* Download é mock (sem backend) · no-op que apenas fecha menu/seleção. */
  function downloadFiles() {
    closeMenu();
  }

  function deleteFiles(ids: string[]) {
    const set = new Set(ids);
    setFiles((prev) => prev.filter((f) => !set.has(f.id)));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
    setConfirmDeleteIds(null);
  }

  /* ─── Upload (modal + FileUpload sml-ui · múltiplos) ──────────────────────── */
  function handleStagedAdd(picked: File[]) {
    if (picked.length === 0) return;
    const next: UploadedFile[] = picked.map((f) => ({
      id: makeFileId(),
      name: f.name,
      size: f.size,
      type: f.type,
      progress: 100,
      status: 'complete',
      file: f,
    }));
    setStaged((prev) => [...prev, ...next]);
  }
  function handleStagedRemove(id: string) {
    setStaged((prev) => prev.filter((f) => f.id !== id));
  }
  function closeUpload() {
    setUploadOpen(false);
    setStaged([]);
  }
  /* Commit · prepend como 'enviando' e agenda o assentamento (animação). */
  function commitUpload() {
    if (staged.length === 0) return;
    const ts = nowIso();
    const added: CandidateFile[] = staged.map((s) => ({
      id: s.id,
      name: s.name,
      sizeBytes: s.size,
      lastAccess: ts,
      uploading: true,
    }));
    const ids = new Set(added.map((a) => a.id));
    setFiles((prev) => [...added, ...prev]);
    const timer = window.setTimeout(() => {
      setFiles((prev) => prev.map((f) => (ids.has(f.id) ? { ...f, uploading: false } : f)));
      settleTimers.current = settleTimers.current.filter((t) => t !== timer);
    }, UPLOAD_SETTLE_MS);
    settleTimers.current.push(timer);
    setUploadOpen(false);
    setStaged([]);
  }

  const deleteCount = confirmDeleteIds?.length ?? 0;
  const stagedCount = staged.length;

  const bulkActions: BulkAction[] = [
    {
      id: 'download',
      label: 'Baixar',
      icon: <Icon name="download-01" size={20} />,
      onClick: () => {
        downloadFiles();
        clearSelection();
      },
    },
    {
      id: 'delete',
      label: 'Excluir',
      icon: <Icon name="trash-01" size={20} />,
      destructive: true,
      separated: true,
      onClick: () => setConfirmDeleteIds([...selectedIds]),
    },
  ];

  return (
    <div className={styles.arquivos}>
      <div className={styles.head}>
        <h3 className={styles.title}>Arquivos</h3>
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="plus" size={18} />}
          onClick={() => setUploadOpen(true)}
        >
          Novo arquivo
        </Button>
      </div>

      {files.length === 0 ? (
        <span className={styles.emptyHint}>Nenhum arquivo enviado.</span>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <colgroup>
              <col style={{ width: '48%' }} />
              <col style={{ width: '37%' }} />
              <col style={{ width: '15%' }} />
            </colgroup>
            <thead>
              <tr className={styles.headerRow}>
                <th className={styles.th} scope="col">
                  <span className={styles['th--lead']}>
                    <span className={styles.checkboxCell}>
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={toggleAll}
                        aria-label={allSelected ? 'Desmarcar todos' : 'Selecionar todos'}
                      />
                    </span>
                    <span className={styles.thLabel}>
                      Arquivo
                      <span className={styles.thArrow} aria-hidden="true">
                        <Icon name="arrow-down" size={12} />
                      </span>
                    </span>
                  </span>
                </th>
                <th className={styles.th} scope="col">
                  <span className={styles.thLabel}>
                    Último acesso
                    <span className={styles.thArrow} aria-hidden="true">
                      <Icon name="arrow-down" size={12} />
                    </span>
                  </span>
                </th>
                <th className={`${styles.th} ${styles['th--actions']}`} scope="col">
                  <span className={styles.srOnly}>Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {files.map((f, i) => {
                const isSelected = selectedIds.has(f.id);
                const uploading = f.uploading === true;
                return (
                  <tr
                    key={f.id}
                    className={styles.row}
                    data-selected={isSelected ? 'true' : undefined}
                    data-uploading={uploading ? 'true' : undefined}
                    style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                  >
                    <td className={styles.td}>
                      <div className={styles.fileCell}>
                        <span className={styles.checkboxCell}>
                          <Checkbox
                            checked={isSelected}
                            disabled={uploading}
                            onChange={() => toggleRow(f.id)}
                            aria-label={`Selecionar ${f.name}`}
                          />
                        </span>
                        <span className={styles.fileBadge}>
                          <FileBadge name={f.name} size={36} />
                        </span>
                        <Tooltip text={f.name} supportingText={formatFileSize(f.sizeBytes)} side="top">
                          <span className={styles.fileText}>
                            <span className={styles.fileName}>{f.name}</span>
                            {uploading ? (
                              <span className={styles.progressTrack} role="progressbar" aria-label="Enviando arquivo">
                                <span className={styles.progressFill} />
                              </span>
                            ) : (
                              <span className={styles.fileSize}>{formatFileSize(f.sizeBytes)}</span>
                            )}
                          </span>
                        </Tooltip>
                      </div>
                    </td>
                    <td className={styles.td}>
                      {uploading ? (
                        <span className={styles.uploadingLabel}>
                          <span className={styles.spinner} aria-hidden="true" />
                          Enviando…
                        </span>
                      ) : (
                        <span className={styles.access}>{formatFileDateTime(f.lastAccess)}</span>
                      )}
                    </td>
                    <td className={`${styles.td} ${styles['td--actions']}`}>
                      {uploading ? (
                        <span className={styles.actionsPlaceholder} aria-hidden="true" />
                      ) : (
                        <button
                          type="button"
                          className={styles.kebab}
                          data-active={menuFileId === f.id || undefined}
                          onClick={(e) => openMenu(f.id, e)}
                          aria-haspopup="menu"
                          aria-expanded={menuFileId === f.id}
                          aria-label={`Ações para ${f.name}`}
                        >
                          <Icon name="dots-vertical" size={20} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {menuFileId !== null &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div ref={menuRef} className={styles.menu} style={{ top: menuPos.top, left: menuPos.left }} role="menu">
            <button type="button" role="menuitem" className={styles.menuItem} onClick={downloadFiles}>
              <span className={styles.menuItemIcon} aria-hidden="true">
                <Icon name="download-01" size={18} />
              </span>
              Baixar arquivo
            </button>
            <div className={styles.menuDivider} role="separator" />
            <button
              type="button"
              role="menuitem"
              className={styles.menuItem}
              data-destructive="true"
              onClick={() => {
                const id = menuFileId;
                closeMenu();
                setConfirmDeleteIds([id]);
              }}
            >
              <span className={styles.menuItemIcon} aria-hidden="true">
                <Icon name="trash-01" size={18} />
              </span>
              Excluir
            </button>
          </div>,
          document.body,
        )}

      <BulkActionPanel
        open={selectedCount > 0}
        selectedCount={selectedCount}
        totalFiltered={selectableCount}
        countLabel="Selecionados"
        onCancel={clearSelection}
        onSelectAll={selectAll}
        actions={bulkActions}
        positioning="parent"
      />

      <Modal
        open={uploadOpen}
        onClose={closeUpload}
        title="Enviar arquivos"
        subtitle="Arraste ou selecione um ou mais arquivos para anexar ao candidato."
        size="md"
        featuredIcon={<Icon name="upload-cloud-02" size={24} />}
        featuredIconVariant="default"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={closeUpload}>
              Cancelar
            </Button>
            <Button variant="primary" disabled={stagedCount === 0} onClick={commitUpload}>
              {stagedCount > 1 ? `Adicionar ${stagedCount} arquivos` : 'Adicionar arquivo'}
            </Button>
          </>
        }
      >
        <FileUpload
          multiple
          hint="Qualquer formato · até 25MB por arquivo"
          files={staged}
          onFilesAdd={handleStagedAdd}
          onFileRemove={handleStagedRemove}
        />
      </Modal>

      <Modal
        open={confirmDeleteIds !== null}
        onClose={() => setConfirmDeleteIds(null)}
        title={deleteCount > 1 ? `Excluir ${deleteCount} arquivos?` : 'Excluir arquivo?'}
        subtitle="Essa ação não pode ser desfeita. Os arquivos serão removidos permanentemente."
        size="sm"
        featuredIcon={<Icon name="trash-01" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmDeleteIds(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              onClick={() => {
                if (confirmDeleteIds) deleteFiles(confirmDeleteIds);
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
