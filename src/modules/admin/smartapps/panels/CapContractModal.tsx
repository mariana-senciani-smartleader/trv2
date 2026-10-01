import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { Button, Checkbox, Modal } from '@smartleader/ui';
import type { CapPackage } from '../data';
import styles from './capContractModal.module.css';

interface CapContractModalProps {
  open: boolean;
  packages: CapPackage[];
  onClose: () => void;
  onContracted: (packageId: string) => void;
  /** Copy · defaults = pacote CAP do Connector. */
  title?: string;
  subtitle?: string;
  /** Unidade exibida em cada pacote (ex: "admissões adicionais"). */
  unitLabel?: string;
  confirmLabel?: string;
  /** Condições com aceite obrigatório · o link abre as condições no próprio modal. */
  terms?: { title: string; items: string[]; acceptLead: string; linkLabel: string };
  /** Texto do sucesso · default fala de "pacote adicionado ao plano". */
  renderSuccess?: (packageName: string) => ReactNode;
}

const DEFAULT_TITLE = 'Contratar pacote CAP';
const DEFAULT_SUBTITLE = 'Adicione chamadas extras ao seu plano sem precisar fazer upgrade. O pacote é adicionado imediatamente e cobrado na próxima fatura.';

type Step = 'select' | 'terms' | 'success';

function formatBRL(v: number) {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatCalls(n: number) {
  if (n >= 10000) return `${(n / 1000).toLocaleString('pt-BR')}k`;
  return n.toLocaleString('pt-BR');
}

export default function CapContractModal({
  open,
  packages,
  onClose,
  onContracted,
  title = DEFAULT_TITLE,
  subtitle = DEFAULT_SUBTITLE,
  unitLabel = 'chamadas adicionais',
  confirmLabel = 'Contratar pacote',
  terms,
  renderSuccess,
}: CapContractModalProps) {
  const [step, setStep] = useState<Step>('select');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(packages[1]?.id ?? packages[0]?.id ?? '');
  const [justContractedName, setJustContractedName] = useState<string>('');
  const prevOpenRef = useRef(open);

  /* Sync external state · prop `open` voltou a true (transição closed→open) ·
     resetar a máquina de estados interna pra próxima sessão começar limpa.
     Conditional unmount foi descartado pra preservar a animação de saída do
     Modal (sl-modalOut, 0.25s forwards). Comparação via ref garante one-shot
     por transição · não dispara em mudança de `packages` durante a sessão. */
  useEffect(() => {
    const opened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (opened) {
      setStep('select');
      setTermsAccepted(false);
      setSelectedId(packages[1]?.id ?? packages[0]?.id ?? '');
    }
  }, [open, packages]);

  function handleContract() {
    const pkg = packages.find((p) => p.id === selectedId);
    if (!pkg) return;
    onContracted(pkg.id);
    setJustContractedName(pkg.name);
    setStep('success');
  }

  if (step === 'success') {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title="Pacote adicionado!"
        featuredIcon={<CheckCircle2 size={24} strokeWidth={2} />}
        featuredIconVariant="success"
        headerType="centerAligned"
        actions={
          <Button variant="primary" onClick={onClose}>Fechar</Button>
        }
      >
        <p className={styles.successText}>
          {renderSuccess ? renderSuccess(justContractedName) : (
            <>
              <strong>{justContractedName}</strong> foi adicionado ao seu plano e já está disponível.
              Uma linha correspondente aparece no seu extrato de cobrança.
            </>
          )}
        </p>
      </Modal>
    );
  }

  if (step === 'terms' && terms) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        title={terms.title}
        size="md"
        actions={
          <Button variant="secondary" onClick={() => setStep('select')}>Voltar</Button>
        }
      >
        <ul className={styles.termsList}>
          {terms.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      featuredIcon={<Sparkles size={20} strokeWidth={2} />}
      size="lg"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button
            variant="primary"
            onClick={handleContract}
            disabled={Boolean(terms) && !termsAccepted}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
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
                  +{formatCalls(pkg.additionalCalls)} {unitLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
      {terms && (
        <div className={styles.terms}>
          <Checkbox checked={termsAccepted} onChange={setTermsAccepted}>
            {terms.acceptLead}{' '}
            <button
              type="button"
              className={styles.termsLink}
              onClick={(e) => {
                /* dentro do <label> · não alterna o checkbox */
                e.preventDefault();
                e.stopPropagation();
                setStep('terms');
              }}
            >
              {terms.linkLabel}
            </button>
            .
          </Checkbox>
        </div>
      )}
    </Modal>
  );
}
