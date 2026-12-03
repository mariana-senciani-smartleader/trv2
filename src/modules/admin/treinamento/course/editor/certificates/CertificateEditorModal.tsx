import { useState } from 'react';
import { Button, Icon, Input, Modal, SegmentedControl } from '@smartleader/ui';
import { newId } from '../../data/seed';
import {
  clampField,
  createSignatureField,
  ORIENTATION_LABEL,
  ORIENTATION_SIZE,
  SIGNATURE_ROLES,
  SIGNATURE_ROLE_ORDER,
} from '../../rules/certificate';
import type { CertificateOrientation, CertificateTemplate, SignatureRole } from '../../types';
import { SAMPLE_CONTENT } from './certificateContent';
import { CertificateCanvas } from './CertificateCanvas';
import styles from './certificates.module.css';

export interface CertificateEditorModalProps {
  template: CertificateTemplate;
  onClose: () => void;
  onSave: (template: CertificateTemplate) => void;
}

/**
 * Editor do modelo · nome, layout e o local das assinaturas sobre a arte.
 * Arrastar o campo na arte é o mesmo gesto dos serviços de assinatura online:
 * escolhe quem assina, solta onde a linha deve sair.
 */
export function CertificateEditorModal({ template, onClose, onSave }: CertificateEditorModalProps) {
  const [draft, setDraft] = useState<CertificateTemplate>(template);
  const [selectedId, setSelectedId] = useState<string | null>(template.signatures[0]?.id ?? null);
  const [submitted, setSubmitted] = useState(false);

  const isUpload = draft.art.kind === 'upload';
  const nameMissing = !draft.name.trim();

  const addField = (role: SignatureRole) => {
    const field = createSignatureField(newId('signature'), role, draft.signatures);
    setDraft((current) => ({ ...current, signatures: [...current.signatures, field] }));
    setSelectedId(field.id);
  };

  const moveField = (id: string, x: number, y: number) =>
    setDraft((current) => ({
      ...current,
      signatures: current.signatures.map((field) => (field.id === id ? clampField({ ...field, x, y }) : field)),
    }));

  const renameField = (id: string, label: string) =>
    setDraft((current) => ({
      ...current,
      signatures: current.signatures.map((field) => (field.id === id ? { ...field, label } : field)),
    }));

  const removeField = (id: string) =>
    setDraft((current) => ({ ...current, signatures: current.signatures.filter((field) => field.id !== id) }));

  const save = () => {
    setSubmitted(true);
    if (nameMissing) return;
    onSave({ ...draft, name: draft.name.trim() });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={template.signatures.length === 0 && isUpload ? 'Novo certificado' : 'Editar certificado'}
      subtitle="Defina o nome, o layout e onde cada assinatura entra na arte."
      size="xl"
      /* Largo o bastante pra coluna lateral caber os três papéis numa linha. */
      maxWidth={1320}
      featuredIcon={<Icon name="certificate-02" size={24} />}
      headerType="horizontalLeftAligned"
      divider
      /* A arte e a coluna de assinaturas passam da tela em notebook · o corpo
         é que rola, com header e ações fixos. */
      maxHeight="viewport"
      /* Abre por cima da base de certificados. */
      baseZIndex={520}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            Salvar modelo
          </Button>
        </>
      }
    >
      <div className={styles.editorLayout}>
        <CertificateCanvas
          template={draft}
          content={SAMPLE_CONTENT}
          editable
          selectedFieldId={selectedId}
          onSelectField={setSelectedId}
          onMoveField={moveField}
          onRemoveField={removeField}
        />

        <div className={styles.editorSide}>
          <Input
            id="certificate-name"
            label="Nome do modelo"
            required
            placeholder="Ex.: Certificado institucional"
            error={submitted && nameMissing ? 'Dê um nome ao modelo.' : undefined}
            value={draft.name}
            onChange={(event) => {
              const name = event.target.value;
              setDraft((current) => ({ ...current, name }));
            }}
          />

          {isUpload && (
            <div className={styles.section}>
              <p className={styles.sectionTitle}>Layout</p>
              <SegmentedControl<CertificateOrientation>
                ariaLabel="Orientação do certificado"
                options={[
                  { value: 'landscape', label: ORIENTATION_LABEL.landscape },
                  { value: 'portrait', label: ORIENTATION_LABEL.portrait },
                ]}
                value={draft.orientation}
                onChange={(orientation) => setDraft((current) => ({ ...current, orientation }))}
              />
              <p className={styles.sectionHint}>Tamanho recomendado: {ORIENTATION_SIZE[draft.orientation]} (300 dpi).</p>
            </div>
          )}

          <div className={styles.section}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionTitle}>Adicione o local das assinaturas</p>
            </div>
            <div className={styles.roleButtons}>
              {SIGNATURE_ROLE_ORDER.map((role) => (
                <Button
                  key={role}
                  variant="secondary"
                  size="sm"
                  iconLeading={<Icon name="plus" size={14} />}
                  onClick={() => addField(role)}
                >
                  {SIGNATURE_ROLES[role].label}
                </Button>
              ))}
            </div>

            {draft.signatures.length === 0 ? (
              <p className={styles.emptyFields}>
                Nenhuma assinatura ainda. Escolha quem assina e arraste a linha para o lugar certo na arte.
              </p>
            ) : (
              <ul className={styles.fieldList}>
                {draft.signatures.map((field) => (
                  <li key={field.id} className={styles.fieldRow} data-selected={field.id === selectedId}>
                    {/* A linha seleciona o campo na arte · o mesmo que clicar nele
                        no certificado, só que pelo outro lado. */}
                    <button
                      type="button"
                      className={styles.fieldRowPick}
                      aria-pressed={field.id === selectedId}
                      onClick={() => setSelectedId(field.id)}
                    >
                      <span className={styles.fieldRowText}>
                        {SIGNATURE_ROLES[field.role].label}
                        <small>{SIGNATURE_ROLES[field.role].hint}</small>
                      </span>
                    </button>
                    <Button
                      variant="tertiary"
                      size="sm"
                      iconOnly
                      aria-label={`Remover ${SIGNATURE_ROLES[field.role].label}`}
                      onClick={() => removeField(field.id)}
                    >
                      <Icon name="trash-03" size={16} />
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            {selectedId && (
              <Input
                id="certificate-field-label"
                label="Texto sob a linha"
                placeholder="Ex.: Coordenação de RH"
                value={draft.signatures.find((field) => field.id === selectedId)?.label ?? ''}
                onChange={(event) => renameField(selectedId, event.target.value)}
              />
            )}
          </div>

          <div className={styles.guide}>
            <p className={styles.guideTitle}>
              <Icon name="lightbulb-02" size={16} className={styles.guideIcon} />
              Como desenhar o certificado
            </p>
            <ul className={styles.guideList}>
              <li>
                <Icon name="check" size={14} className={styles.guideIcon} />
                <span>
                  Exporte em <strong>{ORIENTATION_SIZE[draft.orientation]}</strong>, PNG ou JPG, em 300 dpi.
                </span>
              </li>
              <li>
                <Icon name="check" size={14} className={styles.guideIcon} />
                <span>
                  Deixe o <strong>terço inferior livre</strong> para as assinaturas e o selo.
                </span>
              </li>
              <li>
                <Icon name="check" size={14} className={styles.guideIcon} />
                <span>
                  Não escreva o nome do aluno, o curso nem a data na arte: o sistema <strong>preenche esses campos</strong>.
                </span>
              </li>
              <li>
                <Icon name="check" size={14} className={styles.guideIcon} />
                <span>
                  Mantenha <strong>margem de 1 cm</strong> nas bordas e contraste alto atrás das linhas de assinatura.
                </span>
              </li>
              <li>
                <Icon name="check" size={14} className={styles.guideIcon} />
                <span>
                  A assinatura do aluno é enviada por ele na conclusão · reserve um espaço mesmo que esteja vazio agora.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Modal>
  );
}
