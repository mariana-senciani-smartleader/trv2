import { useState } from 'react';
import { CustomFieldControl } from '../../../../shared/custom-fields/CustomFieldControl';
import type { CustomFieldAnswer } from '../../../../shared/custom-fields/answers';
import type { FieldDraft } from '../rules/customFields';
import styles from './FieldPreview.module.css';

/**
 * Prévia do campo no perfil do colaborador · interativa, para o admin testar a
 * lista antes de salvar. Nada do que se marca aqui é gravado. O controle é o
 * mesmo do modal de edição do perfil.
 */
export function FieldPreview({ draft }: { draft: FieldDraft }) {
  const [value, setValue] = useState<CustomFieldAnswer>('');

  if (draft.type === null) {
    return <p className={styles.empty}>Escolha o tipo de campo para ver como ele aparece no perfil.</p>;
  }

  const options = draft.options.map((option) => option.trim()).filter(Boolean);
  if (draft.type === 'options' && options.length === 0) {
    return <p className={styles.empty}>Adicione as opções para ver como a lista aparece no perfil.</p>;
  }

  return (
    <CustomFieldControl
      id="custom-field-preview"
      field={{ ...draft, type: draft.type, name: draft.name.trim() || 'Nome do campo', options }}
      value={value}
      onChange={setValue}
    />
  );
}
