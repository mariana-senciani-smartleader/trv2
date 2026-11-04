import { DatePicker, Input, Select, Textarea, Toggle } from '@smartleader/ui';
import { ACTION_PLAN_PEOPLE, findPlanPerson } from '../../data/action-plans';
import { ACTION_PLAN_NAME_MAX_LENGTH, assignableResponsibles, fromIsoDate, toIsoDate } from '../../rules';
import type { ActionPlanDraft, ActionPlanDraftErrors, ActionPlanViewer } from '../../types';
import { ActivityList } from './ActivityList';
import { PersonAvatar } from './PersonLabel';
import styles from './ActionPlanForm.module.css';

interface ActionPlanFormProps {
  draft: ActionPlanDraft;
  onChange: (draft: ActionPlanDraft) => void;
  /** Só aparecem depois da 1ª tentativa de salvar. */
  errors: ActionPlanDraftErrors;
  viewer: ActionPlanViewer;
  /** Criador (e quem cria) troca o responsável · o responsável editando, não. */
  canChangeResponsible: boolean;
  /** Criador (e quem cria) mexe nas configurações: notificações e a chave do responsável. */
  canChangeSettings: boolean;
  /** Pessoa que já é responsável · entra na lista mesmo se não for escolhível (ex.: desligada). */
  currentResponsibleId: string | null;
}

/**
 * Corpo do modal no modo de criar/editar · campos na ordem do Smartleader atual
 * (nome, datas, responsável, atividades, observações, configurações), com a chave
 * nova "Responsável pode editar o plano".
 */
export function ActionPlanForm({
  draft,
  onChange,
  errors,
  viewer,
  canChangeResponsible,
  canChangeSettings,
  currentResponsibleId,
}: ActionPlanFormProps) {
  const set = (patch: Partial<ActionPlanDraft>) => onChange({ ...draft, ...patch });

  const assignable = assignableResponsibles(viewer, ACTION_PLAN_PEOPLE);
  const current = currentResponsibleId ? findPlanPerson(currentResponsibleId) : undefined;
  const people = current && !assignable.some((person) => person.id === current.id) ? [current, ...assignable] : assignable;
  const responsibleOptions = people.map((person) => ({
    value: person.id,
    label: person.active ? person.name : `${person.name} (desligado(a))`,
    searchText: `${person.name} ${person.jobTitle}`,
    icon: <PersonAvatar personId={person.id} />,
  }));

  return (
    <div className={styles.form}>
      <Input
        id="action-plan-name"
        label="Nome do plano"
        required
        placeholder="Digite o nome do plano"
        maxLength={ACTION_PLAN_NAME_MAX_LENGTH}
        value={draft.name}
        error={errors.name}
        onChange={(event) => set({ name: event.target.value })}
      />

      <div className={styles.dates}>
        <DatePicker
          id="action-plan-starts-at"
          label="Data de início"
          required
          placeholder="Selecione a data de início"
          value={draft.startsAt ? fromIsoDate(draft.startsAt) : null}
          error={errors.startsAt}
          onChange={(date) => set({ startsAt: date ? toIsoDate(date) : null })}
        />
        <DatePicker
          id="action-plan-ends-at"
          label="Data de fim"
          required
          placeholder="Selecione a data de fim"
          value={draft.endsAt ? fromIsoDate(draft.endsAt) : null}
          error={errors.endsAt}
          onChange={(date) => set({ endsAt: date ? toIsoDate(date) : null })}
        />
      </div>

      <Select
        id="action-plan-responsible"
        label="Responsável"
        required
        placeholder="Selecione o responsável"
        options={responsibleOptions}
        value={draft.responsibleId ?? ''}
        /* Foto de quem está escolhido no campo (Victor, 14/10/2026) · o DS repete o visual da opção via iconLeading. */
        iconLeading={draft.responsibleId ? <PersonAvatar personId={draft.responsibleId} /> : undefined}
        error={errors.responsibleId}
        disabled={!canChangeResponsible}
        hint={
          canChangeResponsible
            ? 'Ao trocar o responsável, o histórico do plano continua inteiro.'
            : 'Só quem criou o plano e os administradores trocam o responsável.'
        }
        onChange={(value) => set({ responsibleId: value })}
      />

      <section className={styles.activities} aria-labelledby="action-plan-activities-title">
        <h3 id="action-plan-activities-title" className={styles.sectionBand}>
          Defina as atividades do plano de ação ({draft.activities.length})
        </h3>
        <ActivityList
          mode="edit"
          activities={draft.activities}
          error={errors.activities}
          onChange={(activities) => set({ activities })}
        />
      </section>

      <Textarea
        id="action-plan-observations"
        label="Observações"
        placeholder="Digite as observações"
        rows={3}
        value={draft.observations}
        onChange={(event) => set({ observations: event.target.value })}
      />

      {/* Configurações ficam com o criador · o responsável editando não as vê. */}
      {canChangeSettings && (
        <section className={styles.settings} aria-labelledby="action-plan-settings-title">
          <h3 id="action-plan-settings-title" className={styles.sectionTitle}>
            Configurações do plano de ação
          </h3>
          <Toggle
            size="sm"
            label="Enviar notificações ao responsável"
            supportingText="E-mail e pendência no Início ao receber o plano e quando o prazo estiver chegando."
            checked={draft.notificationsEnabled}
            onChange={(checked) => set({ notificationsEnabled: checked })}
          />
          <Toggle
            size="sm"
            label="Responsável pode editar o plano"
            supportingText="Desligada, o responsável só atualiza o andamento das atividades. Ligada, também edita nome, datas, atividades e observações."
            checked={draft.responsibleCanEdit}
            onChange={(checked) => set({ responsibleCanEdit: checked })}
          />
        </section>
      )}
    </div>
  );
}
