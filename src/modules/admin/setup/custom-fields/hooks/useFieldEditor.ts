import { useState, type FormEvent } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { hasDraftErrors, isFieldTypeId, isYesNoOptions, validateDraft, type DraftErrors, type FieldDraft } from '../rules/customFields';
import type { CustomField } from '../../../../shared/custom-fields/types';

export interface FieldEditor {
  draft: FieldDraft;
  errors: DraftErrors;
  /**
   * Identidade de cada opção enquanto o editor está aberto · o que é gravado
   * continua sendo só `draft.options`, uma lista de textos. Serve pra arrastar
   * e pra `key` da linha: a posição muda a cada reordenação, o texto pode
   * repetir enquanto está sendo digitado, e nenhum dos dois identifica a linha.
   */
  optionIds: string[];
  update: (next: Partial<FieldDraft>) => void;
  setOption: (index: number, value: string) => void;
  removeOption: (index: number) => void;
  moveOption: (from: number, to: number) => void;
  changeType: (value: string) => void;
  submit: (event?: FormEvent) => void;
}

/* Contador de módulo · o id só precisa ser único dentro desta sessão de edição,
   nunca sai do componente. Função de módulo (não componente) pra não quebrar o
   Fast Refresh deste arquivo. */
let optionSeq = 0;
function makeOptionId() {
  optionSeq += 1;
  return `option-${optionSeq}`;
}

/**
 * Ajusta a lista de ids ao novo tamanho da lista de opções, preservando o id de
 * cada posição que continua existindo. Vale pras trocas que mexem no fim da
 * lista (adicionar uma opção, abrir uma lista nova) e pras que substituem a
 * lista inteira (preencher com Sim e Não). Remover e reordenar passam os ids
 * prontos, porque aí a posição não basta.
 */
function fitOptionIds(ids: string[], length: number): string[] {
  if (ids.length === length) return ids;
  if (ids.length > length) return ids.slice(0, length);
  return [...ids, ...Array.from({ length: length - ids.length }, () => makeOptionId())];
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
  const [optionIds, setOptionIds] = useState<string[]>(() => initial.options.map(() => makeOptionId()));
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validateDraft(fields, draft, field?.id) : {};

  /* Sim e Não se excluem · a lista volta a uma resposta assim que fica com só esses dois. */
  const applyDraft = (next: Partial<FieldDraft>, nextIds?: string[]) => {
    const options = next.options;
    if (options !== undefined) {
      setOptionIds((current) => nextIds ?? fitOptionIds(current, options.length));
    }
    setDraft((current) => {
      const merged = { ...current, ...next };
      return isYesNoOptions(merged.options) ? { ...merged, multiple: false } : merged;
    });
  };

  const update = (next: Partial<FieldDraft>) => applyDraft(next);
  const setOption = (index: number, value: string) =>
    update({ options: draft.options.map((option, position) => (position === index ? value : option)) });
  const removeOption = (index: number) =>
    applyDraft(
      { options: draft.options.filter((_, position) => position !== index) },
      optionIds.filter((_, position) => position !== index),
    );
  const moveOption = (from: number, to: number) => {
    if (from === to) return;
    applyDraft({ options: arrayMove(draft.options, from, to) }, arrayMove(optionIds, from, to));
  };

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

  return { draft, errors, optionIds, update, setOption, removeOption, moveOption, changeType, submit };
}
