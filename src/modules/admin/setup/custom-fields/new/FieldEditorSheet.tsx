import { Button, Sheet } from '@smartleader/ui';
import type { FieldDraft } from '../rules/customFields';
import type { CustomField } from '../types';
import { FieldEditorSections } from './FieldEditorSections';
import { useFieldEditor } from './useFieldEditor';
import styles from './FieldEditorSections.module.css';

export interface FieldEditorProps {
  open: boolean;
  /** Campo em edição · `null` cria um campo novo. */
  field: CustomField | null;
  initial: FieldDraft;
  fields: CustomField[];
  onClose: () => void;
  onSave: (draft: FieldDraft) => void;
}

const FORM_ID = 'custom-field-editor-form';

/**
 * Editor do campo em painel lateral (Dw) · mesma ideia do editor de "Lista de
 * Valores" do formulário de Avaliações, com a prévia do perfil no fim. O pai
 * monta o painel com `key` novo a cada abertura, então o rascunho nasce do `initial`.
 */
export function FieldEditorSheet({ open, field, initial, fields, onClose, onSave }: FieldEditorProps) {
  const editor = useFieldEditor(initial, fields, field, onSave);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      size="lg"
      title={field ? 'Editar campo' : 'Novo campo'}
      description="Defina como o campo aparece e é preenchido no perfil dos colaboradores."
      actions={
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID}>
            {field ? 'Salvar alterações' : 'Criar campo'}
          </Button>
        </div>
      }
    >
      <FieldEditorSections editor={editor} formId={FORM_ID} withPreview />
    </Sheet>
  );
}
