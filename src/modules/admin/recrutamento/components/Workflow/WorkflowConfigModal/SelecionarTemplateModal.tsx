import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button, Icon } from '@smartleader/ui';
import {
  NOTIFICATION_TEMPLATES,
  type NotificationTemplate,
} from '../../../data/notification-templates';
import { EmailPreview } from '../../../../../../components/shared/EmailPreview';
import styles from './SelecionarTemplateModal.module.css';

export interface SelecionarTemplateModalProps {
  open: boolean;
  onClose: () => void;
  /** templateId atual da linha · pré-seleciona o card ao abrir. */
  value: string | null;
  /** Confirma a seleção do template. */
  onConfirm: (templateId: string) => void;
}

/* Modal "Selecionar template" (Figma 129-15721 grid / 130-16367 split). Shell
   self-contained (espelha o ImportRoteiroModal · overlay z acima da
   NotificacoesModal sml-ui) · 2 estados no container central: grid de cards
   (sem preview) ↔ split de 2 colunas (lista + preview do email), com crossfade
   sutil ao abrir/fechar o preview. */
export function SelecionarTemplateModal({
  open,
  onClose,
  value,
  onConfirm,
}: SelecionarTemplateModalProps) {
  const [selectedId, setSelectedId] = useState<string | null>(value);
  /* previewId · null = grid · set = split aberto naquele template. */
  const [previewId, setPreviewId] = useState<string | null>(null);
  /* Snapshot · mantém o email renderizado durante o fade-out do split. */
  const [lastPreviewId, setLastPreviewId] = useState<string | null>(null);
  const [prevOpen, setPrevOpen] = useState(open);

  /* Reset ao abrir · pré-seleciona o template atual + volta pro grid ("adjust
     state during render" · sem setState-in-effect · invariante #10). */
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setSelectedId(value);
      setPreviewId(null);
    }
  }

  /* Escape · fecha o preview primeiro; sem preview, fecha o picker. O
     stopPropagation evita que o Escape vaze pra NotificacoesModal embaixo. */
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (previewId !== null) setPreviewId(null);
      else onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, previewId, onClose]);

  function openPreview(id: string) {
    setSelectedId(id);
    setPreviewId(id);
    setLastPreviewId(id);
  }

  function handleConfirm() {
    if (selectedId) onConfirm(selectedId);
  }

  if (!open || typeof document === 'undefined') return null;

  const isSplit = previewId !== null;
  const displayId = previewId ?? lastPreviewId;
  const displayTemplate =
    NOTIFICATION_TEMPLATES.find((t) => t.id === displayId) ??
    NOTIFICATION_TEMPLATES[0];

  /* Card de template · reusado nos 2 views (grid 3-col + lista 1-col). */
  function renderCard(t: NotificationTemplate) {
    const selected = t.id === selectedId;
    return (
      <div
        key={t.id}
        role="radio"
        aria-checked={selected}
        tabIndex={0}
        className={styles.card}
        data-selected={selected || undefined}
        onClick={() => setSelectedId(t.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedId(t.id);
          }
        }}
      >
        <div className={styles.cardHeader}>
          <span className={styles.featuredIcon} aria-hidden="true">
            <Icon name="mail-01" size={16} />
          </span>
          <span
            className={styles.radio}
            data-checked={selected || undefined}
            aria-hidden="true"
          />
        </div>
        <div className={styles.cardText}>
          <span className={styles.cardName}>{t.name}</span>
          <span className={styles.cardSub}>
            Clique no botão abaixo para ver o preview
          </span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          iconLeading={<Icon name="eye" size={20} />}
          onClick={(e) => {
            e.stopPropagation();
            openPreview(t.id);
          }}
        >
          Preview
        </Button>
      </div>
    );
  }

  return createPortal(
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Selecionar template"
      >
        <header className={styles.header}>
          <span className={styles.title}>Selecionar template</span>
          <span className={styles.subtitle}>
            Selecione um template de email abaixo
          </span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Fechar"
          >
            <Icon name="x-close" size={24} />
          </button>
        </header>

        <div className={styles.content}>
          {/* Grid view · sem preview */}
          <div
            className={styles.gridView}
            data-active={!isSplit || undefined}
            aria-hidden={isSplit}
          >
            <div
              className={styles.grid}
              role="radiogroup"
              aria-label="Templates de email"
            >
              {NOTIFICATION_TEMPLATES.map(renderCard)}
            </div>
          </div>

          {/* Split view · preview aberto */}
          <div
            className={styles.splitView}
            data-active={isSplit || undefined}
            aria-hidden={!isSplit}
          >
            <div
              className={styles.listCol}
              role="radiogroup"
              aria-label="Templates de email"
            >
              {NOTIFICATION_TEMPLATES.map(renderCard)}
            </div>
            <div className={styles.previewPane}>
              <div className={styles.previewClose}>
                <Button
                  variant="tertiary"
                  iconTrailing={<Icon name="x-close" size={20} />}
                  onClick={() => setPreviewId(null)}
                >
                  Fechar preview
                </Button>
              </div>
              <div className={styles.previewScroll}>
                <EmailPreview
                  subject={displayTemplate.email.subject}
                  body={displayTemplate.email.body}
                />
              </div>
            </div>
          </div>
        </div>

        <footer className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="check" size={20} />}
            disabled={!selectedId}
            onClick={handleConfirm}
          >
            Selecionar template
          </Button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
