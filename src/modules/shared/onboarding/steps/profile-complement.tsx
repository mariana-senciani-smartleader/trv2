import { useCallback, useState } from 'react';
import { MultiselectField } from '@smartleader/ui';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import { editableByCollaborator } from '../../custom-fields/access';
import { useCustomFields } from '../../custom-fields/store';
import { getCustomFieldAnswers, isAnswered, saveCustomFieldAnswers } from '../../custom-fields/answers';
import type { FieldTypeId } from '../../custom-fields/types';
import pfStyles from './personal-fields.module.css';
import styles from './profile-complement.module.css';

/** Resposta por campo · texto, ou a lista de opções marcadas. */
export type ProfileComplementValue = Record<string, string | string[]>;

/* Placeholder por tipo · mesmas máscaras que o perfil usa (telefone, celular, hora). */
const PLACEHOLDER: Partial<Record<FieldTypeId, string>> = {
  input_single_line: 'Digite a resposta',
  only_numbers: '0',
  input_multilines: 'Digite a resposta',
  phone_number: '(00) 0000-0000',
  cellphone_number: '(00) 00000-0000',
};

/**
 * Continuação de "Sobre você" · coleta os campos personalizados da empresa que
 * o colaborador pode editar (Setup > Campos Personalizados). Para quem preenche,
 * é só mais um bloco do próprio cadastro: mesmo visual dos campos pessoais, sem
 * mencionar "campos personalizados". Os obrigatórios travam o avanço.
 */
export default function ProfileComplementStep(props: OnboardingStepProps<ProfileComplementValue>) {
  const fields = editableByCollaborator(useCustomFields());
  /* Começa do que já está no perfil · o que for preenchido aqui volta pra lá. */
  const [values, setValues] = useState<ProfileComplementValue>(() => {
    if (props.value) return props.value;
    const saved = getCustomFieldAnswers();
    return Object.fromEntries(fields.filter((field) => field.id in saved).map((field) => [field.id, saved[field.id]]));
  });
  const [showErrors, setShowErrors] = useState(false);

  const missing = fields.filter((field) => field.required && !isAnswered(values[field.id]));

  const setField = useCallback(
    (id: string, value: string | string[]) => {
      setValues((prev) => {
        const next = { ...prev, [id]: value };
        props.onChange(next);
        return next;
      });
    },
    [props],
  );

  const handleContinue = () => {
    if (missing.length > 0) {
      setShowErrors(true);
      return;
    }
    saveCustomFieldAnswers(values);
    props.onComplete(values);
  };

  const hasRequired = fields.some((field) => field.required);

  return (
    <StepFrame
      stepNumber={props.stepNumber ?? 1}
      totalSteps={props.totalSteps ?? 1}
      title={props.content.title || 'Mais um pouco *sobre você*'}
      body={props.content.body}
      onContinue={handleContinue}
      continueLabel="Continuar"
      hint={
        showErrors && missing.length > 0
          ? `Preencha ${missing.length === 1 ? 'o campo obrigatório' : `os ${missing.length} campos obrigatórios`} para continuar`
          : hasRequired
            ? 'Campos com * são obrigatórios · tudo fica editável no seu perfil'
            : 'Tudo fica editável no seu perfil'
      }
    >
      <div className={pfStyles.fields}>
        {fields.map((field) => {
          const fieldId = `pc-${field.id}`;
          const value = values[field.id];
          const error = showErrors && field.required && !isAnswered(value);
          const label = (
            <span className={pfStyles.label}>
              {field.name}
              {field.required && (
                <span className={styles.required} aria-hidden="true">
                  {' '}*
                </span>
              )}
            </span>
          );
          const help = field.description ? <span className={styles.help}>{field.description}</span> : null;
          const errorText = error ? (
            <span className={styles.error} role="alert">
              Campo obrigatório.
            </span>
          ) : null;

          if (field.type === 'options' && field.multiple) {
            return (
              <div key={field.id} className={pfStyles.field}>
                <MultiselectField
                  id={fieldId}
                  label={field.name}
                  required={field.required}
                  hint={field.description || undefined}
                  error={error ? 'Campo obrigatório.' : undefined}
                  placeholder="Selecione as opções"
                  options={field.options.map((option) => ({ value: option, label: option }))}
                  value={Array.isArray(value) ? value : []}
                  onChange={(next) => setField(field.id, next)}
                />
              </div>
            );
          }

          const text = typeof value === 'string' ? value : '';
          const invalid = error ? styles.invalid : '';
          let control;
          if (field.type === 'options') {
            control = (
              <select
                id={fieldId}
                className={`${pfStyles.select} ${invalid}`}
                value={text}
                required={field.required}
                onChange={(event) => setField(field.id, event.target.value)}
              >
                <option value="">Selecione</option>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            );
          } else if (field.type === 'input_multilines') {
            control = (
              <textarea
                id={fieldId}
                className={`${pfStyles.textarea} ${invalid}`}
                value={text}
                rows={4}
                placeholder={PLACEHOLDER[field.type]}
                required={field.required}
                onChange={(event) => setField(field.id, event.target.value)}
              />
            );
          } else {
            const inputType =
              field.type === 'date'
                ? 'date'
                : field.type === 'time'
                  ? 'time'
                  : field.type === 'phone_number' || field.type === 'cellphone_number'
                    ? 'tel'
                    : 'text';
            control = (
              <input
                id={fieldId}
                type={inputType}
                inputMode={field.type === 'only_numbers' ? 'numeric' : undefined}
                className={`${pfStyles.input} ${invalid}`}
                value={text}
                placeholder={PLACEHOLDER[field.type]}
                required={field.required}
                onChange={(event) =>
                  setField(
                    field.id,
                    field.type === 'only_numbers' ? event.target.value.replace(/\D/g, '') : event.target.value,
                  )
                }
              />
            );
          }

          return (
            <label key={field.id} htmlFor={fieldId} className={pfStyles.field}>
              {label}
              {control}
              {help}
              {errorText}
            </label>
          );
        })}
      </div>
    </StepFrame>
  );
}
