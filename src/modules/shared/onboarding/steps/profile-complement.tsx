import { useCallback, useState } from 'react';
import { StepFrame } from '../player/StepFrame';
import type { OnboardingStepProps } from '../types';
import { editableByCollaborator } from '../../custom-fields/access';
import { useCustomFields } from '../../custom-fields/store';
import { CustomFieldControl } from '../../custom-fields/CustomFieldControl';
import { getCustomFieldAnswers, isAnswered, saveCustomFieldAnswers } from '../../custom-fields/answers';
import pfStyles from './personal-fields.module.css';

/** Resposta por campo · texto, ou a lista de opções marcadas. */
export type ProfileComplementValue = Record<string, string | string[]>;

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

  /* `onChange` fora do updater: o React pode rodar o updater mais de uma vez
     (StrictMode re-executa), e avisar o pai lá dentro duplicava o aviso. */
  const setField = useCallback(
    (id: string, value: string | string[]) => {
      const next = { ...values, [id]: value };
      setValues(next);
      props.onChange(next);
    },
    [props, values],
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
        {/* O mesmo `CustomFieldControl` do Setup e do perfil · aqui os campos
            eram montados à mão e saíam diferentes: a lista de uma resposta era
            um `<select>` nativo enquanto a de várias já usava o DS, e data e
            hora eram `input type="date"/"time"` do navegador. */}
        {fields.map((field) => (
          <CustomFieldControl
            key={field.id}
            id={`pc-${field.id}`}
            field={field}
            value={values[field.id]}
            onChange={(next) => setField(field.id, next)}
            error={showErrors && field.required && !isAnswered(values[field.id]) ? 'Campo obrigatório.' : undefined}
          />
        ))}
      </div>
    </StepFrame>
  );
}
