import { Button, Modal } from '@smartleader/ui';
import { FieldEditorSections, PreviewSection } from './FieldEditorSections';
import type { FieldEditorProps } from './FieldEditorSheet';
import { useFieldEditor } from './useFieldEditor';
import styles from './FieldEditorModal.module.css';

const FORM_ID = 'custom-field-editor-modal-form';

/**
 * Editor do campo em modal (Md) · as mesmas seções do painel lateral, com a
 * prévia do perfil numa coluna fixa à direita, visível enquanto o admin
 * configura. Cabeçalho e rodapé fixos; só o corpo rola.
 */
export function FieldEditorModal({ open, field, initial, fields, onClose, onSave }: FieldEditorProps) {
  const editor = useFieldEditor(initial, fields, field, onSave);

  return (
    <Modal
      open={open}
      onClose={onClose}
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
          <FieldEditorSections editor={editor} formId={FORM_ID} withPreview={false} />
        </div>
        <aside className={styles.aside} aria-label="Prévia no perfil">
          <PreviewSection draft={editor.draft} />
        </aside>
      </div>
    </Modal>
  );
}
