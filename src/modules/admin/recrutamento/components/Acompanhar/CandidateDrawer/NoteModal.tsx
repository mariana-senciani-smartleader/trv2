import { useRef } from 'react';
import {
  Avatar,
  Button,
  Icon,
  Modal,
  SiaTextEditor,
  type SiaTextEditorHandle,
} from '@smartleader/ui';
import { TRACKING_STAGES } from '../../../data/tracking-stages';
import { type CandidateNote, formatNoteDateTime } from '../../../data/candidate-notes';
import styles from './NoteModal.module.css';

const STAGE_LABELS: Record<string, string> = Object.fromEntries(
  TRACKING_STAGES.map((s) => [s.id, s.label]),
);

function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface NoteModalProps {
  /** Anotação aberta · null fecha o modal. */
  note: CandidateNote | null;
  onClose: () => void;
  onSave: (id: string, body: string) => void;
  /** Pede exclusão · o consumidor abre o modal de confirmação. */
  onRequestDelete: (id: string) => void;
}

/* Modal de visualização/edição de uma anotação (Figma 180-25698) · meta +
   SiaTextEditor (rich text) + Excluir/Fechar/Salvar. Editor não-controlado
   (defaultValue keyado por id) · o HTML é lido via ref no Salvar. */
export function NoteModal({ note, onClose, onSave, onRequestDelete }: NoteModalProps) {
  const editorRef = useRef<SiaTextEditorHandle>(null);

  function handleSave() {
    if (!note) return;
    const html = editorRef.current?.getHTML() ?? note.body;
    onSave(note.id, html);
  }

  return (
    <Modal
      open={!!note}
      onClose={onClose}
      title="Anotações do candidato"
      className={styles.modalPanel}
      maxHeight="viewport"
      actions={
        note ? (
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.deleteLink}
              onClick={() => onRequestDelete(note.id)}
            >
              <Icon name="trash-01" size={18} />
              Excluir anotação
            </button>
            <div className={styles.footerRight}>
              <Button variant="secondary" onClick={onClose}>
                Fechar
              </Button>
              <Button variant="primary" iconLeading={<Icon name="save-01" size={18} />} onClick={handleSave}>
                Salvar
              </Button>
            </div>
          </div>
        ) : null
      }
    >
      {note && (
        <div className={styles.body}>
          <div className={styles.meta}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Icon name="user-01" size={16} />
                Criado por
              </span>
              <span className={styles.metaValue}>
                <Avatar
                  size="xs"
                  src={note.authorAvatarUrl}
                  initials={initialsOf(note.authorName)}
                  color={note.authorColor}
                  alt={note.authorName}
                />
                <span className={styles.metaStrong}>{note.authorName}</span>
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Icon name="calendar" size={16} />
                Data de criação
              </span>
              <span className={styles.metaStrong}>{formatNoteDateTime(note.createdAt)}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Icon name="flip-forward" size={16} />
                Etapa
              </span>
              <span className={styles.metaValue}>
                <span className={styles.stagePill}>{STAGE_LABELS[note.stageId] ?? note.stageId}</span>
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>
                <Icon name="clock" size={16} />
                Última alteração
              </span>
              <span className={styles.metaStrong}>{formatNoteDateTime(note.updatedAt)}</span>
            </div>
          </div>

          <div className={styles.editorWrap}>
            <SiaTextEditor
              key={note.id}
              ref={editorRef}
              defaultValue={note.body}
              format="html"
              placeholder="Escreva uma anotação..."
              aria-label="Conteúdo da anotação"
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
