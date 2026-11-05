import { useState } from 'react';
import { Button, Modal } from '@smartleader/ui';
import { FieldEditorSections, PreviewSection } from './FieldEditorSections';
import type { FieldDraft } from '../rules/customFields';
import type { CustomField } from '../../../../shared/custom-fields/types';
import { useFieldEditor } from '../hooks/useFieldEditor';
import styles from './FieldEditorModal.module.css';

const FORM_ID = 'custom-field-editor-form';

interface FieldEditorModalProps {
  open: boolean;
  /** Campo em edição · `null` cria um campo novo. */
  field: CustomField | null;
  initial: FieldDraft;
  fields: CustomField[];
  onClose: () => void;
  onSave: (draft: FieldDraft) => void;
}

/**
 * Editor do campo · mesma ideia do editor de "Lista de Valores" do formulário de
 * Avaliações, com a prévia do perfil numa coluna fixa à direita, visível
 * enquanto o admin configura. Cabeçalho e rodapé fixos; só o corpo rola. O pai
 * monta o modal com `key` novo a cada abertura, então o rascunho nasce do `initial`.
 */
export function FieldEditorModal({ open, field, initial, fields, onClose, onSave }: FieldEditorModalProps) {
  const editor = useFieldEditor(initial, fields, field, onSave);
  /* Com uma opção pega pelo teclado, o Esc é do arrasto · sem isto o modal
     fecharia junto e levaria tudo o que já foi preenchido. */
  const [reordering, setReordering] = useState(false);

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeOnEscape={!reordering}
      title={field ? 'Editar campo' : 'Novo campo'}
      subtitle="Defina como o campo aparece e é preenchido no perfil dos colaboradores."
      size="xl"
      /* 720px do `xl` não cabe formulário e prévia lado a lado. */
      maxWidth={1040}
      maxHeight="viewport"
      divider
      actionsType="horizontalRight"
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID}>
            {field ? 'Salvar alterações' : 'Criar campo'}
          </Button>
        </>
      }
    >
      <div className={styles.layout}>
        <div className={styles.form}>
          <FieldEditorSections editor={editor} formId={FORM_ID} onReorderingChange={setReordering} />
        </div>
        <aside className={styles.aside} aria-label="Prévia no perfil">
          <PreviewSection draft={editor.draft} />
        </aside>
      </div>
    </Modal>
  );
}
