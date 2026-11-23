import { useState } from 'react';
import { useParams } from 'react-router';
import { Button, Modal } from '@smartleader/ui';
import { useProfile } from '../../../../hooks/useProfile';
import { viewerAccess, type ProfileViewer } from '../../custom-fields/access';
import {
  formatAnswer,
  isAnswered,
  saveCustomFieldAnswers,
  useCustomFieldAnswers,
  type CustomFieldAnswer,
  type CustomFieldAnswers,
} from '../../custom-fields/answers';
import { CustomFieldControl } from '../../custom-fields/CustomFieldControl';
import { useCustomFields } from '../../custom-fields/store';
import type { CustomField } from '../../custom-fields/types';
import SectionCard from './SectionCard';
import ProfileFieldGrid from './ProfileFieldGrid';
import EditAction from './EditAction';
import styles from './CustomFieldsSection.module.css';

const REQUIRED_ERROR = 'Campo obrigatório.';

/**
 * Quem está olhando · no próprio perfil vale o acesso do colaborador; no perfil
 * de um liderado (`/profile/:employeeId`), o do líder. Admin edita tudo.
 */
function useProfileViewer(): ProfileViewer {
  const { currentProfile } = useProfile();
  const { employeeId } = useParams();
  if (currentProfile === 'admin' || currentProfile === 'superadmin') return 'admin';
  return employeeId && currentProfile === 'leader' ? 'leader' : 'collaborator';
}

interface CustomFieldsModalProps {
  fields: { field: CustomField; editable: boolean }[];
  answers: CustomFieldAnswers;
  onClose: () => void;
}

/**
 * Edição da seção · os campos visíveis em duas colunas, como na produção. Os de
 * Apenas ver aparecem desabilitados. A seção só salva com os obrigatórios
 * respondidos.
 */
function CustomFieldsModal({ fields, answers, onClose }: CustomFieldsModalProps) {
  const [draft, setDraft] = useState<CustomFieldAnswers>(answers);
  const [showErrors, setShowErrors] = useState(false);

  const missing = fields.filter(({ field, editable }) => editable && field.required && !isAnswered(draft[field.id]));

  const setValue = (id: string, value: CustomFieldAnswer) => setDraft((current) => ({ ...current, [id]: value }));

  const save = () => {
    if (missing.length > 0) {
      setShowErrors(true);
      return;
    }
    saveCustomFieldAnswers(
      Object.fromEntries(fields.filter(({ editable }) => editable).map(({ field }) => [field.id, draft[field.id] ?? ''])),
    );
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Campos Personalizados"
      size="xl"
      maxWidth={960}
      maxHeight="viewport"
      divider
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={save}>
            Salvar
          </Button>
        </>
      }
    >
      <div className={styles.grid}>
        {fields.map(({ field, editable }) => (
          <CustomFieldControl
            key={field.id}
            id={`profile-custom-field-${field.id}`}
            field={field}
            value={draft[field.id]}
            onChange={(value) => setValue(field.id, value)}
            disabled={!editable}
            error={showErrors && missing.some((item) => item.field.id === field.id) ? REQUIRED_ERROR : undefined}
          />
        ))}
      </div>
    </Modal>
  );
}

interface CustomFieldsSectionProps {
  className?: string;
  pulsing?: boolean;
}

/**
 * Bloco Campos Personalizados do perfil · lê os campos do Setup e as respostas
 * do colaborador. Mostra só o que o perfil de quem olha pode ver; o lápis
 * aparece quando há ao menos um campo editável e abre o modal da seção.
 */
export function CustomFieldsSection({ className, pulsing = false }: CustomFieldsSectionProps) {
  const viewer = useProfileViewer();
  const allFields = useCustomFields();
  const answers = useCustomFieldAnswers();
  const [editorKey, setEditorKey] = useState<number | null>(null);

  const visible = allFields
    .map((field) => ({ field, level: viewerAccess(field, viewer) }))
    .filter(({ level }) => level !== 'none')
    .map(({ field, level }) => ({ field, editable: level === 'edit' }));

  if (visible.length === 0) return null;

  const canEdit = visible.some(({ editable }) => editable);

  return (
    <div className={className}>
      <SectionCard
        id="profile-custom-fields"
        title="Campos Personalizados"
        pulsing={pulsing}
        collapsible
        actions={canEdit ? <EditAction label="Campos Personalizados" onClick={() => setEditorKey(Date.now())} /> : undefined}
      >
        <ProfileFieldGrid
          fields={visible.map(({ field }) => ({
            id: field.id,
            label: field.name,
            value: formatAnswer(answers[field.id]),
          }))}
        />
      </SectionCard>

      {editorKey !== null && (
        <CustomFieldsModal key={editorKey} fields={visible} answers={answers} onClose={() => setEditorKey(null)} />
      )}
    </div>
  );
}

export default CustomFieldsSection;
