import { useState, useCallback } from 'react';
import { StepFrame } from '../player/StepFrame';
import type {
  ItemConfig,
  OnboardingStepProps,
  PersonalFieldId,
  PersonalFieldsItemConfig,
} from '../types';
import {
  PERSONAL_FIELD_LABELS,
  PERSONAL_FIELD_IDS,
  PERSONAL_FIELD_INPUT,
  PERSONAL_FIELD_PLACEHOLDER,
  selectOptionsFor,
} from '../personalFields';
import styles from './personal-fields.module.css';

type PersonalFieldsValue = Partial<Record<PersonalFieldId, string>>;

function isPersonalFieldsConfig(
  config: ItemConfig | undefined,
): config is PersonalFieldsItemConfig {
  return Boolean(config && config.kind === 'personal-fields');
}

/**
 * Personal Fields step · renderer config-driven.
 *
 * Lê `props.itemConfig` (PersonalFieldsItemConfig) e renderiza apenas os
 * campos ligados pelo admin, na ordem definida. O tipo de input por campo
 * vem de PERSONAL_FIELD_INPUT (shared). É um step opcional · pode pular.
 */
export default function PersonalFieldsStep(
  props: OnboardingStepProps<PersonalFieldsValue>,
) {
  const config = isPersonalFieldsConfig(props.itemConfig)
    ? props.itemConfig
    : undefined;

  /* Sem config (item oficial não configurado ainda) → cai nos 11 campos
     todos ligados · mesmo espírito do fallback do passo de documentos. */
  const enabledFields = config?.fields?.length
    ? config.fields.filter((f) => f.enabled)
    : PERSONAL_FIELD_IDS.map((id) => ({ id, enabled: true }));

  const [values, setValues] = useState<PersonalFieldsValue>(props.value ?? {});

  const setField = useCallback(
    (id: PersonalFieldId, value: string) => {
      setValues((prev) => {
        const next = { ...prev, [id]: value };
        props.onChange(next);
        return next;
      });
    },
    [props],
  );

  const handleContinue = useCallback(() => {
    props.onComplete(values);
  }, [props, values]);

  return (
    <StepFrame
      stepNumber={props.stepNumber ?? 1}
      totalSteps={props.totalSteps ?? 1}
      title={props.content.title || 'Conta um pouco *sobre você*'}
      body={props.content.body}
      onContinue={handleContinue}
      continueLabel="Continuar"
      hint={
        config?.instruction ||
        'Pode pular o que preferir · tudo fica editável no seu perfil'
      }
    >
      {enabledFields.length === 0 ? (
        <p className={styles.emptyNote}>
          Nenhum campo configurado para esta etapa. Você pode seguir.
        </p>
      ) : (
        <div className={styles.fields}>
          {enabledFields.map((field) => {
            const id = field.id;
            const label = PERSONAL_FIELD_LABELS[id];
            const input = PERSONAL_FIELD_INPUT[id];
            const placeholder = PERSONAL_FIELD_PLACEHOLDER[id];
            const value = values[id] ?? '';
            const fieldId = `pf-${id}`;
            const options = selectOptionsFor(id);

            return (
              <label key={id} htmlFor={fieldId} className={styles.field}>
                <span className={styles.label}>{label}</span>

                {input === 'select' && options ? (
                  <select
                    id={fieldId}
                    className={styles.select}
                    value={value}
                    onChange={(e) => setField(id, e.target.value)}
                  >
                    <option value="">Selecione</option>
                    {options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : input === 'date' ? (
                  <input
                    id={fieldId}
                    type="date"
                    className={styles.input}
                    value={value}
                    onChange={(e) => setField(id, e.target.value)}
                  />
                ) : input === 'textarea' || input === 'list' ? (
                  <textarea
                    id={fieldId}
                    className={styles.textarea}
                    value={value}
                    placeholder={placeholder}
                    rows={input === 'list' ? 3 : 4}
                    onChange={(e) => setField(id, e.target.value)}
                  />
                ) : (
                  <input
                    id={fieldId}
                    type="text"
                    className={styles.input}
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => setField(id, e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
      )}
    </StepFrame>
  );
}
