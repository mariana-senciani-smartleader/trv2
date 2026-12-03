import { useState } from 'react';
import { Avatar, Button, EmptyState, Icon } from '@smartleader/ui';
import { useNavigate } from 'react-router';
import { getTrails } from '../../../universidade/lib/studio/catalog-persistence';
import { AchievementBadge } from '../gamification/AchievementBadge';
import type { Course } from '../../types';
import { FormCard } from '../components/FormCard';
import { AchievementModal } from '../modals/AchievementModal';
import { FacilitatorPickerModal } from '../modals/FacilitatorPickerModal';
import type { CourseEdit } from '../useCourseEditor';
import styles from './steps.module.css';

/*
 * Etapas opcionais · Facilitadores, Gamificação, Fórum e Trilhas. O conteúdo
 * delas é o mesmo das abas de antes; só passaram a ser etapas da trilha.
 *
 * Cada etapa é um card inteiro (o `data-step` da página) e tudo o que ela tem
 * dentro é subcard · nada de lista solta encostada na borda do card da etapa.
 */

interface StepProps {
  course: Course;
  edit: CourseEdit;
}

function StepHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className={styles.stepHeader}>
      <div className={styles.stepHeading}>
        <h2 className={styles.stepTitle}>{title}</h2>
        <p className={styles.stepSubtitle}>{subtitle}</p>
      </div>
    </header>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

export function FacilitatorsStep({ course, edit }: StepProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const facilitators = course.facilitators;

  return (
    <div className={styles.step}>
      <StepHeader title="Facilitadores" subtitle="Quem conduz o treinamento e aparece na página do curso." />

      <FormCard
        title="Responsáveis"
        requirement="optional"
        description="Interno ou externo · precisam de e-mail no perfil."
        actions={
          facilitators.length > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              iconLeading={<Icon name="plus" size={16} />}
              onClick={() => setPickerOpen(true)}
            >
              Adicionar
            </Button>
          ) : undefined
        }
      >
        {facilitators.length === 0 ? (
          <div className={styles.emptyBox}>
            <EmptyState
              iconName="users-01"
              title="Nenhum facilitador ainda"
              subtitle="Adicione quem conduz o treinamento. Eles aparecem na página do curso."
              action={{
                label: 'Adicionar facilitadores',
                icon: <Icon name="plus" size={16} />,
                onClick: () => setPickerOpen(true),
              }}
            />
          </div>
        ) : (
          <ul className={styles.list}>
            {facilitators.map((facilitator) => (
              <li key={facilitator.id} className={styles.listRow}>
                <Avatar size="sm" initials={initials(facilitator.name)} alt={facilitator.name} />
                <span className={styles.listText}>
                  {facilitator.name}
                  <small>
                    {facilitator.email} · {facilitator.kind === 'internal' ? 'Interno' : 'Externo'}
                  </small>
                </span>
                <button
                  type="button"
                  className={styles.iconButton}
                  data-tone="danger"
                  aria-label={`Remover ${facilitator.name}`}
                  onClick={() =>
                    edit((current) => ({
                      ...current,
                      facilitators: current.facilitators.filter((item) => item.id !== facilitator.id),
                    }))
                  }
                >
                  <Icon name="trash-03" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </FormCard>

      {pickerOpen && (
        <FacilitatorPickerModal
          selected={facilitators}
          onClose={() => setPickerOpen(false)}
          onSave={(next) => edit((current) => ({ ...current, facilitators: next }))}
        />
      )}
    </div>
  );
}

export function GamificationStep({ course, edit }: StepProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const achievements = course.achievements;

  return (
    <div className={styles.step}>
      <StepHeader title="Gamificação" subtitle="O que o colaborador desbloqueia conforme avança no curso." />

      <FormCard
        title="Conquistas"
        requirement="optional"
        description="Cada conquista abre num percentual de conclusão e vale pontos."
        actions={
          achievements.length > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              iconLeading={<Icon name="plus" size={16} />}
              onClick={() => setModalOpen(true)}
            >
              Nova conquista
            </Button>
          ) : undefined
        }
      >
        {achievements.length === 0 ? (
          <div className={styles.emptyBox}>
            <EmptyState
              iconName="trophy-01"
              title="Nenhuma conquista ainda"
              subtitle="Crie conquistas que o colaborador desbloqueia ao avançar no curso."
              action={{ label: 'Nova conquista', icon: <Icon name="plus" size={16} />, onClick: () => setModalOpen(true) }}
            />
          </div>
        ) : (
          <ul className={styles.list}>
            {achievements.map((achievement) => (
              <li key={achievement.id} className={styles.listRow}>
                <AchievementBadge badgeId={achievement.badgeId} size={44} />
                <span className={styles.listText}>
                  {achievement.name}
                  <small>
                    {achievement.completionPct}% de conclusão · {achievement.points} pontos
                  </small>
                </span>
                <button
                  type="button"
                  className={styles.iconButton}
                  data-tone="danger"
                  aria-label={`Remover ${achievement.name}`}
                  onClick={() =>
                    edit((current) => ({
                      ...current,
                      achievements: current.achievements.filter((item) => item.id !== achievement.id),
                    }))
                  }
                >
                  <Icon name="trash-03" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </FormCard>

      {modalOpen && (
        <AchievementModal
          onClose={() => setModalOpen(false)}
          onSave={(achievement) => {
            edit((current) => ({ ...current, achievements: [...current.achievements, achievement] }));
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

export function ForumStep() {
  return (
    <div className={styles.step}>
      <StepHeader title="Fórum" subtitle="Perguntas e comentários dos alunos sobre o curso." />

      <FormCard
        title="Discussões"
        requirement="optional"
        description="O fórum é alimentado pelos colaboradores depois que o curso é publicado."
      >
        <div className={styles.emptyBox}>
          <EmptyState
            iconName="message-chat-circle"
            title="Sem interações ainda"
            subtitle="Nada para moderar enquanto o curso não estiver publicado."
          />
        </div>
      </FormCard>
    </div>
  );
}

export function TrailsStep({ course }: Pick<StepProps, 'course'>) {
  const navigate = useNavigate();
  const trails = getTrails().filter((trail) => trail.contentIds.includes(course.id));

  return (
    <div className={styles.step}>
      <StepHeader title="Trilhas" subtitle="Trilhas de aprendizagem que incluem este curso." />

      <FormCard
        title="Trilhas vinculadas"
        requirement="optional"
        description="O vínculo é feito na gestão de Trilhas · aqui é só a leitura."
      >
        {trails.length === 0 ? (
          <div className={styles.emptyBox}>
            <EmptyState
              iconName="route"
              title="Nenhuma trilha vinculada"
              subtitle="Este curso pode ser incluído em uma trilha na gestão de Trilhas."
              action={{ label: 'Ir para Trilhas', onClick: () => navigate('/studio?tab=trilhas&sub=trilhas') }}
            />
          </div>
        ) : (
          <ul className={styles.list}>
            {trails.map((trail) => (
              <li key={trail.id} className={styles.listRow}>
                <span className={styles.badgeIcon} aria-hidden="true">
                  <Icon name="route" size={20} />
                </span>
                <span className={styles.listText}>
                  {trail.title}
                  <small>
                    {trail.contentIds.length} conteúdos · {trail.duration}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </FormCard>
    </div>
  );
}
