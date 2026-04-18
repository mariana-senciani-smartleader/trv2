import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, X } from 'lucide-react';
import type { BillingEntry, BillingEntryType } from '../data';
import { downloadReceipt } from './receiptGenerator';
import styles from './billingEntryDetailModal.module.css';

interface BillingEntryDetailModalProps {
  entry: BillingEntry | null;
  onClose: () => void;
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const TYPE_LABEL: Record<BillingEntryType, string> = {
  subscription:   'Mensalidade recorrente',
  overage:        'Excedente do plano',
  'cap-purchase': 'Pacote CAP adquirido',
};

export default function BillingEntryDetailModal({ entry, onClose }: BillingEntryDetailModalProps) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!entry || closing) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, closing]);

  function handleClose() {
    setClosing(true);
    setTimeout(() => {
      onClose();
      setClosing(false);
    }, 250);
  }

  if (!entry) return null;

  return createPortal(
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <span className={styles.headerEyebrow}>{TYPE_LABEL[entry.type]}</span>
            <h2 className={styles.title}>{entry.description}</h2>
          </div>
          <button type="button" className={styles.closeBtn} onClick={handleClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.amountBlock}>
            <span className={styles.amountLabel}>Valor</span>
            <span className={styles.amountValue}>{formatBRL(entry.amount)}</span>
          </div>

          <div className={styles.detailsGrid}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Data</span>
              <span className={styles.detailValue}>{formatDateTime(entry.date)}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status</span>
              <span className={`${styles.statusPill} ${styles[`status_${entry.status}`]}`}>
                {entry.status === 'paid' ? 'Pago' : entry.status === 'pending' ? 'Em aberto' : 'Falhou'}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Adicionado por</span>
              <span className={styles.detailValue}>{entry.addedBy}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>ID da transação</span>
              <code className={styles.detailCode}>{entry.id}</code>
            </div>
          </div>
        </div>

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.receiptButton}
            onClick={() => downloadReceipt(entry)}
          >
            <ExternalLink size={16} />
            Baixar recibo em PDF
          </button>
          <button type="button" className={styles.closeFooterBtn} onClick={handleClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
