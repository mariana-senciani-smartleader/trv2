import { useCallback, useMemo, useState } from 'react';
import { FileText, Upload, X, Check } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import type {
  DocumentSlot,
  ItemConfig,
  OnboardingStepProps,
} from '../types';
import { DEFAULT_DOCUMENT_SLOTS } from '../documentSlots';
import styles from './documents.module.css';

interface DocFileMeta {
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
}

/* Chaveado por slot.id · slots são config-driven, ids arbitrários. */
type DocsValue = Record<string, DocFileMeta>;

function isDocumentConfig(
  config: ItemConfig | undefined,
): config is { kind: 'document-upload'; slots?: DocumentSlot[] } {
  return Boolean(config && config.kind === 'document-upload');
}

export default function DocumentsStep(props: OnboardingStepProps<DocsValue>) {
  /* Slots vêm do config do item · fallback nos 3 default quando não
     configurado (item oficial recém-seedado ou sem customização). */
  const slots = useMemo<ReadonlyArray<DocumentSlot>>(() => {
    const config = isDocumentConfig(props.itemConfig) ? props.itemConfig : undefined;
    return config?.slots?.length ? config.slots : DEFAULT_DOCUMENT_SLOTS;
  }, [props.itemConfig]);

  const [docs, setDocs] = useState<DocsValue>(props.value ?? {});

  const handleFile = useCallback(
    (slotId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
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
    (slotId: string) => () => {
      const next: DocsValue = { ...docs };
      delete next[slotId];
      setDocs(next);
      props.onChange(next);
    },
    [docs, props],
  );

  /* Só os obrigatórios travam o avanço · opcionais podem ficar pra depois. */
  const pendingRequired = slots.filter((s) => s.required && !docs[s.id]).length;
  const allRequiredUploaded = pendingRequired === 0;

  const continueLabel = allRequiredUploaded
    ? 'Continuar'
    : `Envie ${pendingRequired} ${pendingRequired === 1 ? 'documento' : 'documentos'}`;

  return (
    <StepFrame
      stepNumber={props.stepNumber ?? 6}
      totalSteps={props.totalSteps ?? 13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete(docs)}
      continueDisabled={!allRequiredUploaded}
      continueLabel={continueLabel}
      hint="Aceitamos PDF, JPG ou PNG · até 10 MB cada"
    >
      <div className={styles.docs}>
        {slots.map((slot) => {
          const file = docs[slot.id];
          const inputId = `doc-${slot.id}`;
          return (
            <label key={slot.id} htmlFor={inputId} className={styles.dropzone}>
              <div className={styles.dropzoneInfo}>
                <div className={styles.dropzoneIcon}>
                  {file ? <FileText size={20} /> : <Upload size={20} />}
                </div>
                <div className={styles.dropzoneLabel}>
                  <span className={styles.dropzoneTitle}>
                    {slot.label}
                    {!slot.required && (
                      <span className={styles.optional}> · opcional</span>
                    )}
                  </span>
                  <span className={styles.dropzoneDesc}>
                    {file
                      ? `${file.name} · ${(file.size / 1024).toFixed(0)} KB`
                      : slot.description ?? 'PDF ou imagem'}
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
                    aria-label={`Remover ${slot.label}`}
                  >
                    <X size={14} strokeWidth={2.5} />
                  </button>
                </span>
              ) : (
                <span className={`${styles.dropzoneStatus} ${styles.statusPending}`}>
                  {slot.required ? 'Pendente' : 'Opcional'}
                </span>
              )}
              <input
                id={inputId}
                type="file"
                name={slot.id}
                accept=".pdf,image/*"
                className={styles.hiddenInput}
                onChange={handleFile(slot.id)}
                aria-label={`Enviar ${slot.label}`}
              />
            </label>
          );
        })}
      </div>
    </StepFrame>
  );
}
