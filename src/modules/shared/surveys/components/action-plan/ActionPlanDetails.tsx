import type { ReactNode } from 'react';
import { Alert, Button, Icon, ProgressBar } from '@smartleader/ui';
import { findPlanPerson, planPersonName } from '../../data/action-plans';
import { actionPlanProgress, formatIsoDate, isActionPlanComplete, needsNewResponsible } from '../../rules';
import type { ActionPlan, ActionPlanPermissions } from '../../types';
import { ActionPlanStatusBadge } from './ActionPlanStatusBadge';
import { ActivityList } from './ActivityList';
import { PersonLabel } from './PersonLabel';
import styles from './ActionPlanDetails.module.css';

interface ActionPlanDetailsProps {
  plan: ActionPlan;
  permissions: ActionPlanPermissions;
  today: string;
  onProgress: (activityId: string, progress: number) => void;
  /** Abre "Transferir plano" · link ao lado do responsável e no aviso de responsável desligado. */
  onTransfer: () => void;
}

/*
 * Avisos do topo do modal · `Alert` do DS no tamanho padrão (`floating`, o card
 * com borda): o `full-width` é a faixa que cruza o container de uma página, não
 * cabe dentro de modal. Ícone = o padrão do DS pra cada cor.
 *
 * Só dois avisos (Victor, 13/10/2026): plano concluído e responsável desligado. O
 * resto já está na tela (editar é o botão do rodapé, excluído é o selo do Status).
 * Ação dentro do aviso = `Button` `link-color`.
 */

/** Concluído não se edita nem se transfere (Victor, 13/10/2026). */
function CompletedNotice({ plan, permissions }: Pick<ActionPlanDetailsProps, 'plan' | 'permissions'>): ReactNode {
  if (plan.deletedAt !== null || !isActionPlanComplete(plan.activities)) return null;
  return (
    <Alert
      color="success"
      title="Plano concluído"
      description={
        permissions.canUpdateProgress
          ? 'Plano concluído não pode ser editado nem transferido. Se precisar mudar algo, desmarque uma atividade para reabrir o plano.'
          : 'Todas as atividades chegaram a 100%. Plano concluído não pode ser editado nem transferido.'
      }
    />
  );
}

/** Responsável saiu da empresa com o plano aberto · o link de transferir vai pra quem pode. */
function LeaverNotice({
  plan,
  permissions,
  flagged,
  onTransfer,
}: Pick<ActionPlanDetailsProps, 'plan' | 'permissions' | 'onTransfer'> & { flagged: boolean }) {
  if (!flagged) return null;
  return (
    <Alert
      color="warning"
      title={`${planPersonName(plan.responsibleId)} foi desligado(a) da empresa`}
      description="Transfira o plano para outra pessoa. O que já foi feito continua no histórico."
      actions={
        permissions.canChangeResponsible ? (
          <Button variant="link-color" size="sm" onClick={onTransfer}>
            Transferir plano
          </Button>
        ) : undefined
      }
    />
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <dt className={styles.fieldLabel}>{label}</dt>
      <dd className={styles.fieldValue}>{children}</dd>
    </div>
  );
}

/**
 * Aba "Plano" do modal no modo leitura · seções separadas por divisor (pedido do
 * Victor em 13/10/2026). É um `<hr>` local: o `ContentDivider` do DS pinta a linha
 * com token de fundo e some no branco · `.sml-ui-pending/content-divider-line-token.md`.
 * "Configurações do plano de ação" só aparece pra quem pode mexer nelas (o criador)
 * · pra quem só lê, é ruído (pedido do Victor em 13/10/2026). "Observações" some
 * quando o plano não tem nenhuma (14/10/2026).
 */
export function ActionPlanDetails({ plan, permissions, today, onProgress, onTransfer }: ActionPlanDetailsProps) {
  const progress = actionPlanProgress(plan.activities);
  const done = plan.activities.filter((activity) => activity.progress >= 100).length;
  const observations = plan.observations.trim();
  const canTransfer = permissions.canChangeResponsible;
  const flagged = needsNewResponsible(plan, (personId) => findPlanPerson(personId)?.active ?? false);

  return (
    <div className={styles.details}>
      <LeaverNotice plan={plan} permissions={permissions} flagged={flagged} onTransfer={onTransfer} />
      <CompletedNotice plan={plan} permissions={permissions} />

      <dl className={styles.summary}>
        <Field label="Status">
          <ActionPlanStatusBadge plan={plan} today={today} />
        </Field>
        <Field label="Período">
          {formatIsoDate(plan.startsAt)} a {formatIsoDate(plan.endsAt)}
        </Field>
        <Field label="Responsável">
          {/* Transferir mora ao lado do responsável (Victor, 13/10/2026) · o modal não tem kebab. */}
          <span className={styles.responsible}>
            <PersonLabel personId={plan.responsibleId} inactiveTone={flagged ? 'warning' : 'gray'} />
            {/* Responsável desligado: o atalho fica só no aviso do topo (Victor, 13/10/2026). */}
            {canTransfer && !flagged && (
              <Button variant="link-color" size="sm" onClick={onTransfer}>
                Transferir
              </Button>
            )}
          </span>
        </Field>
        <Field label="Criado por">
          <PersonLabel personId={plan.creatorId} />
        </Field>
      </dl>

      <hr className={styles.divider} />

      <div className={styles.overall}>
        <div className={styles.overallHeader}>
          <span className={styles.fieldLabel}>Andamento do plano</span>
          <span className={styles.overallValue}>
            {done} de {plan.activities.length} atividades concluídas · {progress}%
          </span>
        </div>
        <ProgressBar value={progress} size="md" label="Andamento do plano" />
      </div>

      <hr className={styles.divider} />

      <section className={styles.section} aria-labelledby="action-plan-view-activities">
        <h3 id="action-plan-view-activities" className={styles.sectionBand}>
          Atividades ({plan.activities.length})
        </h3>
        {permissions.canUpdateProgress ? (
          <ActivityList mode="progress" activities={plan.activities} onProgress={onProgress} />
        ) : (
          <ActivityList mode="read" activities={plan.activities} />
        )}
      </section>

      {observations !== '' && (
        <>
          <hr className={styles.divider} />
          <section className={styles.section} aria-labelledby="action-plan-view-observations">
            <h3 id="action-plan-view-observations" className={styles.sectionTitle}>
              Observações
            </h3>
            <p className={styles.observations}>{observations}</p>
          </section>
        </>
      )}

      {permissions.canChangeSettings && (
        <>
          <hr className={styles.divider} />
          <section className={styles.section} aria-labelledby="action-plan-view-settings">
            <h3 id="action-plan-view-settings" className={styles.sectionTitle}>
              Configurações do plano de ação
            </h3>
            <ul className={styles.settingList}>
              <li className={styles.setting}>
                <Icon name={plan.notificationsEnabled ? 'bell-01' : 'bell-off-01'} size={16} />
                {plan.notificationsEnabled
                  ? 'Notificações ao responsável ativadas'
                  : 'Notificações ao responsável desativadas'}
              </li>
              <li className={styles.setting}>
                <Icon name={plan.responsibleCanEdit ? 'edit-01' : 'lock-01'} size={16} />
                {plan.responsibleCanEdit
                  ? 'O responsável pode editar o plano'
                  : 'O responsável só atualiza o andamento das atividades'}
              </li>
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
