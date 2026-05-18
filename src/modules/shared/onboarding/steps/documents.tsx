import { useCallback, useState } from 'react';
import { FileText, Upload, X, Check } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import styles from './documents.module.css';

type DocId = 'rg-cpf' | 'address-proof' | 'work-card';

interface DocSlot {
  id: DocId;
  title: string;
  desc: string;
}

const DOC_SLOTS: DocSlot[] = [
  { id: 'rg-cpf', title: 'Identidade (RG ou CNH)', desc: 'PDF ou imagem · frente e verso' },
  { id: 'address-proof', title: 'Comprovante de residência', desc: 'Conta de luz, água ou internet · até 90 dias' },
  { id: 'work-card', title: 'Carteira de trabalho digital', desc: 'PDF gerado no app gov.br' },
];

interface DocFileMeta {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

type DocsValue = Partial<Record<DocId, DocFileMeta>>;

export default function DocumentsStep(props: OnboardingStepProps<DocsValue>) {
  const [docs, setDocs] = useState<DocsValue>(props.value ?? {});

  const handleFile = useCallback(
    (slotId: DocId) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const next: DocsValue = {
        ...docs,
        [slotId]: {
          name: file.name,
          size: file.size,
          type: file.type,
          uploadedAt: new Date().toISOString(),
        },
      };
      setDocs(next);
      props.onChange(next);
    },
    [docs, props],
  );

  const handleRemove = useCallback(
    (slotId: DocId) => () => {
      const next: DocsValue = { ...docs };
      delete next[slotId];
      setDocs(next);
      props.onChange(next);
    },
    [docs, props],
  );

  const allUploaded = DOC_SLOTS.every((s) => docs[s.id]);

  return (
    <StepFrame
      stepNumber={6}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete(docs)}
      continueDisabled={!allUploaded}
      continueLabel={allUploaded ? 'Continuar' : 'Envie os 3 documentos'}
      hint="Aceitamos PDF, JPG ou PNG · até 10 MB cada"
    >
      <div className={styles.docs}>
        {DOC_SLOTS.map((slot) => {
          const file = docs[slot.id];
          const inputId = `doc-${slot.id}`;
          return (
            <label key={slot.id} htmlFor={inputId} className={styles.dropzone}>
              <div className={styles.dropzoneInfo}>
                <div className={styles.dropzoneIcon}>
                  {file ? <FileText size={20} /> : <Upload size={20} />}
                </div>
                <div className={styles.dropzoneLabel}>
                  <span className={styles.dropzoneTitle}>{slot.title}</span>
                  <span className={styles.dropzoneDesc}>
                    {file ? `${file.name} · ${(file.size / 1024).toFixed(0)} KB` : slot.desc}
                  </span>
                </div>
              </div>
              {file ? (
                <span className={styles.statusGroup}>
                  <span className={`${styles.dropzoneStatus} ${styles.statusDone}`}>
                    <Check size={12} strokeWidth={2.5} />
                    Enviado
                  </span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={(e) => {
                      e.preventDefault();
                      handleRemove(slot.id)();
                    }}
                    aria-label={`Remover ${slot.title}`}
                  >
                    <X size={14} strokeWidth={2.5} />
                  </button>
                </span>
              ) : (
                <span className={`${styles.dropzoneStatus} ${styles.statusPending}`}>Pendente</span>
              )}
              <input
                id={inputId}
                type="file"
                name={slot.id}
                accept=".pdf,image/*"
                className={styles.hiddenInput}
                onChange={handleFile(slot.id)}
                aria-label={`Enviar ${slot.title}`}
              />
            </label>
          );
        })}
      </div>
    </StepFrame>
  );
}
