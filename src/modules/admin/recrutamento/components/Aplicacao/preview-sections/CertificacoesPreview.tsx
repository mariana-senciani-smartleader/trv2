import { useEffect, useRef, useState } from 'react';
import {
  Button,
  DatePicker,
  FileUpload,
  Icon,
  Input,
  type UploadedFile,
} from '@smartleader/ui';
import { FieldLabel } from '../../NovaVaga/fields/FieldLabel';
import { AnimatedReveal } from '../AnimatedReveal';
import { ItemAccordion } from '../ItemAccordion';
import type {
  AplicacaoConfig,
  FieldRequirement,
} from '../../../data/aplicacao-fields';
import styles from './preview-sections.module.css';

/* ISO yyyy-mm-dd ↔ Date · sml-ui DatePicker usa Date | null. */
function isoToDate(s: string): Date | null {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function dateToISO(d: Date | null): string {
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface CertificacoesPreviewProps {
  config: AplicacaoConfig;
}

interface CertificacaoItem {
  id: string;
  instituicao: string;
  curso: string;
  dataEmissao: string;
  dataExpiracao: string;
  certificadoFiles: UploadedFile[];
}

function emptyItem(): CertificacaoItem {
  return {
    id: `cert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    instituicao: '',
    curso: '',
    dataEmissao: '',
    dataExpiracao: '',
    certificadoFiles: [],
  };
}

const isReq = (r: FieldRequirement) => r === 'required';
const show = (r: FieldRequirement) => r !== 'hidden';

/* Pristine · todos os campos no default + nenhum arquivo de certificado. */
function isPristineItem(it: CertificacaoItem): boolean {
  return (
    !it.instituicao &&
    !it.curso &&
    !it.dataEmissao &&
    !it.dataExpiracao &&
    it.certificadoFiles.length === 0
  );
}

export function CertificacoesPreview({ config }: CertificacoesPreviewProps) {
  const [items, setItems] = useState<CertificacaoItem[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const requiredForcedIdRef = useRef<string | null>(null);

  /* required → auto-add empty form · optional → auto-remove se forçado e pristine. */
  useEffect(() => {
    if (config.certificacao === 'required' && items.length === 0) {
      const newItem = emptyItem();
      requiredForcedIdRef.current = newItem.id;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza items ao mudar config.certificacao (required/optional) · depende de estado anterior + ref + pristine check, não derivável em render
      setItems([newItem]);
      setOpenItemId(newItem.id);
    } else if (config.certificacao === 'optional' && requiredForcedIdRef.current) {
      const forcedId = requiredForcedIdRef.current;
      if (items.length === 1 && items[0].id === forcedId && isPristineItem(items[0])) {
        setItems([]);
        setOpenItemId(null);
        requiredForcedIdRef.current = null;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reage só ao toggle required/optional do config; items/openItemId/ref são lidos mas não devem re-disparar o effect
  }, [config.certificacao]);

  function addItem() {
    const newItem = emptyItem();
    setItems((prev) => [...prev, newItem]);
    setOpenItemId(newItem.id);
  }

  function updateItem<K extends keyof CertificacaoItem>(
    id: string,
    key: K,
    value: CertificacaoItem[K],
  ) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)),
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  return (
    <div className={styles.dynamicSection}>
      <FieldLabel required={isReq(config.certificacao)}>Certificação</FieldLabel>

      {items.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyStateIcon} aria-hidden="true">
            <Icon name="award-04" size={20} />
          </span>
          <p className={styles.emptyStateText}>
            Nenhuma certificação adicionada
          </p>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.itemList} role="list">
          {items.map((item, index) => (
            <ItemAccordion
              key={item.id}
              icon={<Icon name="award-04" size={16} />}
              label={`Certificação ${index + 1}`}
              onRemove={() => removeItem(item.id)}
              removeLabel={`Remover certificação ${index + 1}`}
              open={openItemId === item.id}
              onToggle={(next) => setOpenItemId(next ? item.id : null)}
            >
              <div className={styles.formRow2}>
                <Input
                  label="Instituição"
                  required
                  type="text"
                  value={item.instituicao}
                  onChange={(e) => updateItem(item.id, 'instituicao', e.target.value)}
                  placeholder="Nome da instituição"
                />
                <Input
                  label="Nome do curso"
                  required
                  type="text"
                  value={item.curso}
                  onChange={(e) => updateItem(item.id, 'curso', e.target.value)}
                  placeholder="Ex: AWS Solutions Architect"
                />
              </div>

              <div className={styles.formRow2}>
                <DatePicker
                  id={`cert-emissao-${item.id}`}
                  label="Data de emissão"
                  required
                  value={isoToDate(item.dataEmissao)}
                  onChange={(d) => updateItem(item.id, 'dataEmissao', dateToISO(d))}
                />
                <AnimatedReveal show={show(config.dataExpiracaoCertificacao)}>
                  <DatePicker
                    id={`cert-expiracao-${item.id}`}
                    label="Data de expiração"
                    required={isReq(config.dataExpiracaoCertificacao)}
                    value={isoToDate(item.dataExpiracao)}
                    onChange={(d) => updateItem(item.id, 'dataExpiracao', dateToISO(d))}
                  />
                </AnimatedReveal>
              </div>

              <div className={styles.field}>
                <FieldLabel>Certificado</FieldLabel>
                <FileUpload
                  accept="image/*,.pdf"
                  hint="Imagem ou PDF do certificado"
                  files={item.certificadoFiles}
                  itemVariant="compact"
                  onFilesAdd={(adds) => {
                    const next: UploadedFile[] = adds.map((f, i) => ({
                      id: `${Date.now()}-${i}`,
                      name: f.name,
                      size: f.size,
                      type: f.type,
                      progress: 100,
                      status: 'complete',
                      file: f,
                    }));
                    updateItem(item.id, 'certificadoFiles', [...item.certificadoFiles, ...next]);
                  }}
                  onFileRemove={(fid) =>
                    updateItem(
                      item.id,
                      'certificadoFiles',
                      item.certificadoFiles.filter((f) => f.id !== fid),
                    )
                  }
                />
              </div>
            </ItemAccordion>
          ))}
        </div>
      )}

      <Button
        variant="secondary"
        iconLeading={<Icon name="plus" size={16} />}
        onClick={addItem}
        className={styles.addCta}
      >
        Adicionar certificação
      </Button>
    </div>
  );
}
