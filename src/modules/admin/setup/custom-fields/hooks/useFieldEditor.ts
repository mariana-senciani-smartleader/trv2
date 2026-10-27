import { useState, type FormEvent } from 'react';
import { hasDraftErrors, isFieldTypeId, isYesNoOptions, validateDraft, type DraftErrors, type FieldDraft } from '../rules/customFields';
import type { CustomField } from '../../../../shared/custom-fields/types';

export interface FieldEditor {
  draft: FieldDraft;
  errors: DraftErrors;
  update: (next: Partial<FieldDraft>) => void;
  setOption: (index: number, value: string) => void;
  removeOption: (index: number) => void;
  changeType: (value: string) => void;
  submit: (event?: FormEvent) => void;
}

/**
 * Rascunho do editor de campo. Os erros só aparecem depois da primeira
 * tentativa de salvar.
 */
export function useFieldEditor(
  initial: FieldDraft,
  fields: CustomField[],
  field: CustomField | null,
  onSave: (draft: FieldDraft) => void,
): FieldEditor {
  const [draft, setDraft] = useState<FieldDraft>(initial);
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validateDraft(fields, draft, field?.id) : {};

  /* Sim e Não se excluem · a lista volta a uma resposta assim que fica com só esses dois. */
  const update = (next: Partial<FieldDraft>) =>
    setDraft((current) => {
      const merged = { ...current, ...next };
      return isYesNoOptions(merged.options) ? { ...merged, multiple: false } : merged;
    });
  const setOption = (index: number, value: string) =>
    update({ options: draft.options.map((option, position) => (position === index ? value : option)) });
  const removeOption = (index: number) => update({ options: draft.options.filter((_, position) => position !== index) });

  const changeType = (value: string) => {
    if (!isFieldTypeId(value)) return;
    /* Lista nova começa com duas linhas vazias, o mínimo que ela aceita. */
    const options = value === 'options' && draft.options.length === 0 ? ['', ''] : draft.options;
    update({ type: value, options });
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    setShowErrors(true);
    if (hasDraftErrors(validateDraft(fields, draft, field?.id))) return;
    onSave({
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      options: draft.options.map((option) => option.trim()),
    });
  };

  return { draft, errors, update, setOption, removeOption, changeType, submit };
}
