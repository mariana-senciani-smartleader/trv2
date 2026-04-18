import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Sparkles, X, Zap } from 'lucide-react';
import type { CapPackage } from '../data';
import styles from './capContractModal.module.css';

interface CapContractModalProps {
  open: boolean;
  packages: CapPackage[];
  onClose: () => void;
  onContracted: (packageId: string) => void;
}

type Step = 'select' | 'success';

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatCalls(n: number) {
  if (n >= 1000) return `${(n / 1000).toLocaleString('pt-BR')}k`;
  return n.toLocaleString('pt-BR');
}

export default function CapContractModal({ open, packages, onClose, onContracted }: CapContractModalProps) {
  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState<Step>('select');
  const [selectedId, setSelectedId] = useState<string>(packages[1]?.id ?? packages[0]?.id ?? '');
  const [justContractedName, setJustContractedName] = useState<string>('');

  /* Reset state when opening fresh */
  useEffect(() => {
    if (open) {
      setClosing(false);
      setStep('select');
      setSelectedId(packages[1]?.id ?? packages[0]?.id ?? '');
    }
  }, [open, packages]);

  /* Escape to close */
  useEffect(() => {
    if (!open || closing) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') handleClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, closing]);

  function handleClose() {
    setClosing(true);
    setTimeout(() => {
      onClose();
      setClosing(false);
    }, 250);
  }

  function handleContract() {
    const pkg = packages.find((p) => p.id === selectedId);
    if (!pkg) return;
    onContracted(pkg.id);
    setJustContractedName(pkg.name);
    setStep('success');
  }

  if (!open) return null;

  return createPortal(
    <div
      className={`${styles.overlay} ${closing ? styles.overlayClosing : ''}`}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cap-modal-title"
    >
      <div
        className={`${styles.modal} ${closing ? styles.modalClosing : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {step === 'select' ? (
          <>
            <header className={styles.header}>
              <div className={styles.headerIcon}>
                <Sparkles size={20} strokeWidth={2} />
              </div>
              <div className={styles.headerText}>
                <h2 id="cap-modal-title" className={styles.title}>Contratar pacote CAP</h2>
                <p className={styles.subtitle}>
                  Adicione chamadas extras ao seu plano sem precisar fazer upgrade. O pacote é adicionado
                  imediatamente e cobrado na próxima fatura.
                </p>
              </div>
              <button type="button" className={styles.closeBtn} onClick={handleClose} aria-label="Fechar">
                <X size={20} />
              </button>
            </header>

            <div className={styles.body}>
              <div className={styles.packageList}>
                {packages.map((pkg) => {
                  const selected = pkg.id === selectedId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      className={`${styles.packageCard} ${selected ? styles.packageCardSelected : ''}`}
                      onClick={() => setSelectedId(pkg.id)}
                      aria-pressed={selected}
                    >
                      <div className={styles.packageRadio}>
                        {selected && <span className={styles.packageRadioDot} />}
                      </div>
                      <div className={styles.packageInfo}>
                        <div className={styles.packageTopRow}>
                          <span className={styles.packageName}>
                            <Zap size={14} strokeWidth={2.5} />
                            {pkg.name}
                          </span>
                          <span className={styles.packagePrice}>{formatBRL(pkg.price)}</span>
                        </div>
                        <span className={styles.packageTagline}>{pkg.tagline}</span>
                        <span className={styles.packageCalls}>
                          +{formatCalls(pkg.additionalCalls)} chamadas adicionais
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <footer className={styles.footer}>
              <button type="button" className={styles.btnSecondary} onClick={handleClose}>
                Cancelar
              </button>
              <button type="button" className={styles.btnPrimary} onClick={handleContract}>
                Contratar pacote
              </button>
            </footer>
          </>
        ) : (
          <div className={styles.success}>
            <div className={styles.successIcon}>
              <CheckCircle2 size={48} strokeWidth={2} />
            </div>
            <h2 className={styles.successTitle}>Pacote adicionado!</h2>
            <p className={styles.successText}>
              <strong>{justContractedName}</strong> foi adicionado ao seu plano e já está disponível.
              Uma linha correspondente aparece no seu extrato de cobrança.
            </p>
            <button type="button" className={styles.btnPrimary} onClick={handleClose}>
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
