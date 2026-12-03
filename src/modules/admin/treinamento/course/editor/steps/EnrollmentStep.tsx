import { useMemo, useState } from 'react';
import { Button, Icon, RadioGroup, Tag } from '@smartleader/ui';
import { getClasses } from '../../data/options';
import { classesApply, setEnrollmentAccess } from '../../rules/course';
import type { Course, EnrollmentAccess, EnrollmentRequirement } from '../../types';
import { FormCard } from '../components/FormCard';
import { ClassPickerModal } from '../modals/ClassPickerModal';
import type { CourseEdit } from '../useCourseEditor';
import styles from './steps.module.css';

export interface EnrollmentStepProps {
  course: Course;
  edit: CourseEdit;
}

/**
 * Inscrição · os mesmos três passos do SML (como entram, obrigatoriedade e
 * turmas), agora como cards de escolha em vez de chips estáticos.
 */
export function EnrollmentStep({ course, edit }: EnrollmentStepProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const classes = useMemo(() => getClasses(), []);
  const { enrollment } = course;
  const selectedClasses = enrollment.classIds
    .map((id) => classes.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className={styles.step}>
      <header className={styles.stepHeader}>
        <div className={styles.stepHeading}>
          <h2 className={styles.stepTitle}>Inscrição</h2>
          <p className={styles.stepSubtitle}>
            Como as pessoas entram e quem precisa concluir. <span className={styles.required}>*</span> obrigatório.
          </p>
        </div>
      </header>

      <FormCard title="Passo 1 · Como as pessoas entram" requirement="required">
        <RadioGroup
          name="enrollment-access"
          ariaLabel="Como as pessoas entram"
          type="card"
          orientation="horizontal"
          columns={2}
          value={enrollment.access ?? ''}
          onChange={(value) => edit((current) => ({ ...current, enrollment: setEnrollmentAccess(current.enrollment, value as EnrollmentAccess) }))}
          options={[
            { value: 'classes', label: 'Por Turmas', description: 'Acesso controlado: só quem está nas turmas vê o curso.' },
            { value: 'everyone', label: 'Para Todos', description: 'Aberto no catálogo da empresa para qualquer colaborador.' },
          ]}
        />
      </FormCard>

      <FormCard title="Passo 2 · Obrigatoriedade" requirement="required">
        <RadioGroup
          name="enrollment-requirement"
          ariaLabel="Obrigatoriedade"
          type="card"
          orientation="horizontal"
          columns={2}
          value={enrollment.requirement ?? ''}
          onChange={(value) =>
            edit((current) => ({
              ...current,
              enrollment: { ...current.enrollment, requirement: value as EnrollmentRequirement },
            }))
          }
          options={[
            { value: 'optional', label: 'Opcional', description: 'O colaborador decide se faz · sem pendência.' },
            { value: 'mandatory', label: 'Obrigatório', description: 'Todos com acesso precisam concluir.' },
          ]}
        />
      </FormCard>

      <FormCard
        title="Passo 3 · Turmas"
        description={
          classesApply(enrollment)
            ? 'Turmas que recebem o curso.'
            : 'Não se aplica: o curso está aberto para todos os colaboradores.'
        }
        actions={
          classesApply(enrollment) ? (
            <Button variant="secondary" size="sm" iconLeading={<Icon name="plus" size={16} />} onClick={() => setPickerOpen(true)}>
              Adicionar turmas
            </Button>
          ) : undefined
        }
      >
        {classesApply(enrollment) &&
          (selectedClasses.length === 0 ? (
            <p className={styles.muted}>Nenhuma turma vinculada ainda.</p>
          ) : (
            <div className={styles.chips}>
              {selectedClasses.map((item) => (
                <Tag
                  key={item.id}
                  size="md"
                  action="xClose"
                  closeLabel={`Remover ${item.name}`}
                  onClose={() =>
                    edit((current) => ({
                      ...current,
                      enrollment: { ...current.enrollment, classIds: current.enrollment.classIds.filter((id) => id !== item.id) },
                    }))
                  }
                >
                  {item.name} · {item.people.length} inscritos
                </Tag>
              ))}
            </div>
          ))}
      </FormCard>

      {pickerOpen && (
        <ClassPickerModal
          selectedIds={enrollment.classIds}
          onClose={() => setPickerOpen(false)}
          onSave={(classIds) => edit((current) => ({ ...current, enrollment: { ...current.enrollment, classIds } }))}
        />
      )}
    </div>
  );
}
