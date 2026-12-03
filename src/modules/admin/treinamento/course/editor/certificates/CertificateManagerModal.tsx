import { useRef, useState } from 'react';
import { Badge, Button, DropdownMenu, Icon, Modal } from '@smartleader/ui';
import {
  BUILTIN_TEMPLATES,
  deleteCertificateTemplate,
  duplicateCertificateTemplate,
  getCustomTemplates,
  saveCertificateTemplate,
  useCertificateVersion,
  newUploadTemplate,
} from '../../data/certificateStore';
import { templateSummary } from '../../rules/certificate';
import type { CertificateTemplate } from '../../types';
import { ACCEPTED_ARTWORK, isArtworkFile, readArtwork } from './artworkFile';
import { CertificateCanvas } from './CertificateCanvas';
import { SAMPLE_CONTENT } from './certificateContent';
import { CertificateEditorModal } from './CertificateEditorModal';
import styles from './certificates.module.css';

export interface CertificateManagerModalProps {
  /** Modelo em uso no curso. */
  value: string | null;
  onClose: () => void;
  onSelect: (templateId: string | null) => void;
}

/**
 * Base de certificados · os modelos da empresa e os cinco da base. Daqui o
 * admin envia a própria arte, edita o posicionamento das assinaturas,
 * duplica, exclui e escolhe qual modelo o curso usa.
 */
export function CertificateManagerModal({ value, onClose, onSelect }: CertificateManagerModalProps) {
  useCertificateVersion();
  const custom = getCustomTemplates();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string | null>(value);
  const [editing, setEditing] = useState<CertificateTemplate | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CertificateTemplate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!isArtworkFile(file)) {
      setError('Envie a arte em PNG, JPG ou WEBP.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const artwork = await readArtwork(file);
      const template = newUploadTemplate(file.name, artwork.url);
      setEditing({ ...template, orientation: artwork.orientation });
    } catch {
      setError('Não foi possível abrir a imagem. Tente outro arquivo.');
    } finally {
      setBusy(false);
    }
  };

  const persist = (template: CertificateTemplate) => {
    try {
      const saved = saveCertificateTemplate(template);
      setPicked(saved.id);
      setEditing(null);
      setError(null);
    } catch {
      setError('Não foi possível salvar o modelo. A arte pode ser grande demais para o armazenamento local.');
    }
  };

  const renderCard = (template: CertificateTemplate) => {
    const selected = picked === template.id;
    return (
      <div key={template.id} className={styles.card} data-selected={selected}>
        <button
          type="button"
          className={styles.cardPick}
          aria-pressed={selected}
          onClick={() => setPicked(template.id)}
        >
          <CertificateCanvas template={template} content={SAMPLE_CONTENT} />
          <span className={styles.cardName}>
            {template.name}
            {selected && <Icon name="check-circle" size={16} />}
          </span>
          <span className={styles.cardMeta}>{templateSummary(template)}</span>
        </button>
        <div className={styles.cardActions}>
          {template.builtin ? (
            <Badge size="sm" color="gray">
              Base
            </Badge>
          ) : (
            <Badge size="sm" color="brand">
              Da empresa
            </Badge>
          )}
          <DropdownMenu
            placement="bottom-end"
            trigger={
              <Button variant="tertiary" size="sm" iconOnly aria-label={`Ações de ${template.name}`}>
                <Icon name="dots-vertical" size={16} />
              </Button>
            }
            items={
              template.builtin
                ? [
                    {
                      id: 'duplicate',
                      label: 'Duplicar e editar',
                      icon: <Icon name="copy-01" size={16} />,
                      onSelect: () => {
                        const copy = duplicateCertificateTemplate(template.id);
                        if (copy) setEditing(copy);
                      },
                    },
                  ]
                : [
                    { id: 'edit', label: 'Editar', icon: <Icon name="edit-02" size={16} />, onSelect: () => setEditing(template) },
                    {
                      id: 'duplicate',
                      label: 'Duplicar',
                      icon: <Icon name="copy-01" size={16} />,
                      onSelect: () => duplicateCertificateTemplate(template.id),
                    },
                    { type: 'separator' },
                    {
                      id: 'delete',
                      label: 'Excluir',
                      icon: <Icon name="trash-03" size={16} />,
                      destructive: true,
                      onSelect: () => setPendingDelete(template),
                    },
                  ]
            }
          />
        </div>
      </div>
    );
  };

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title="Base de certificados"
        subtitle="Escolha um modelo para o curso, envie a arte da sua empresa ou edite onde entram as assinaturas."
        size="xl"
        featuredIcon={<Icon name="certificate-01" size={24} />}
        headerType="horizontalLeftAligned"
        divider
        /* A base cresce com os modelos enviados · o corpo é que rola. */
        maxHeight="viewport"
        actions={
          <>
            {value && (
              <Button
                variant="destructive-tertiary"
                onClick={() => {
                  onSelect(null);
                  onClose();
                }}
              >
                Não emitir certificado
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              disabled={!picked}
              onClick={() => {
                onSelect(picked);
                onClose();
              }}
            >
              Usar neste curso
            </Button>
          </>
        }
      >
        <div className={styles.managerLayout}>
          {error && (
            <p role="alert" className={styles.sectionHint}>
              {error}
            </p>
          )}

          <section className={styles.section} aria-label="Certificados da empresa">
            <div className={styles.sectionHead}>
              <p className={styles.sectionTitle}>Certificados da empresa</p>
              <p className={styles.sectionHint}>
                {custom.length === 0 ? 'Nenhum modelo próprio ainda' : `${custom.length} modelo(s)`}
              </p>
            </div>
            <div className={styles.grid}>
              <button
                type="button"
                className={styles.uploadCard}
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                <Icon name="upload-cloud-01" size={24} />
                <span className={styles.uploadCardTitle}>{busy ? 'Abrindo arte…' : 'Enviar meu certificado'}</span>
                <span>PNG, JPG ou WEBP · depois você marca o local das assinaturas</span>
              </button>
              {custom.map(renderCard)}
            </div>
          </section>

          <section className={styles.section} aria-label="Modelos da base">
            <div className={styles.sectionHead}>
              <p className={styles.sectionTitle}>Modelos da base</p>
              <p className={styles.sectionHint}>Prontos para usar · duplique para alterar</p>
            </div>
            <div className={styles.grid}>{BUILTIN_TEMPLATES.map(renderCard)}</div>
          </section>
        </div>
      </Modal>

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_ARTWORK}
        hidden
        aria-label="Enviar arte do certificado"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      {editing && (
        <CertificateEditorModal template={editing} onClose={() => setEditing(null)} onSave={persist} />
      )}

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        baseZIndex={540}
        title="Excluir certificado"
        subtitle={pendingDelete ? `"${pendingDelete.name}" sai da base. Essa ação não pode ser desfeita.` : ''}
        size="sm"
        featuredIcon={<Icon name="trash-03" size={24} />}
        featuredIconVariant="error"
        featuredIconShape="circle"
        actions={
          <>
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive-primary"
              onClick={() => {
                if (pendingDelete) {
                  deleteCertificateTemplate(pendingDelete.id);
                  if (picked === pendingDelete.id) setPicked(null);
                }
                setPendingDelete(null);
              }}
            >
              Excluir
            </Button>
          </>
        }
      />
    </>
  );
}
