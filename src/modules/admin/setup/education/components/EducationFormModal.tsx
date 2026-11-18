import { useState, type FormEvent } from 'react';
import { Button, Icon, Input, Modal } from '@smartleader/ui';
import { NAME_MAX_LENGTH, cleanName, validateName } from '../rules/education';
import type { Education } from '../types';

interface EducationFormModalProps {
  open: boolean;
  /** `null` cria uma escolaridade nova · com valor, edita o nome dela. */
  education: Education | null;
  /** Todas as escolaridades, ativas e arquivadas · base da checagem de nome repetido. */
  educations: Education[];
  onClose: () => void;
  onSave: (name: string) => void;
}

const FORM_ID = 'education-form';

/** Criar e editar usam o mesmo modal · o único dado da escolaridade é o nome. */
export function EducationFormModal({ open, education, educations, onClose, onSave }: EducationFormModalProps) {
  const [name, setName] = useState(education?.name ?? '');
  const [submitted, setSubmitted] = useState(false);

  const error = validateName(name, educations, education?.id ?? null);
  const unchanged = education !== null && cleanName(name) === education.name;
  /* Campo vazio só vira erro depois de tentar salvar · nome repetido avisa
     enquanto digita, antes de o admin perder o que escreveu. */
  const visibleError = error && (submitted || cleanName(name) !== '') ? error : undefined;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (error || unchanged) return;
    onSave(cleanName(name));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      featuredIcon={<Icon name="graduation-hat-01" size={24} />}
      featuredIconVariant="brand"
      title={education ? 'Editar escolaridade' : 'Nova escolaridade'}
      subtitle="O nome aparece nas opções de escolaridade do perfil do colaborador e das vagas."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} disabled={unchanged}>
            {education ? 'Salvar' : 'Criar escolaridade'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={submit} noValidate>
        <Input
          id="education-name"
          label="Nome da escolaridade"
          required
          placeholder="Ex.: Superior completo"
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoFocus
          onChange={(event) => setName(event.target.value)}
          error={visibleError}
        />
      </form>
    </Modal>
  );
}
