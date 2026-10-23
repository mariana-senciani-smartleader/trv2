import { AvatarLabelGroup, EmptyState, Icon, Tag } from '@smartleader/ui';
import { ArrowRight } from 'lucide-react';
import { ADMINS, initialsOf, photoSrc, type Person } from '../../data/people';
import {
  ACCESS_LABELS,
  ROLE_LABELS,
  countLabel,
  type AccessChange,
  type AdminShare,
  type ShareRole,
  type ShareRow,
} from '../../rules/share';
import styles from './MatrixShareModal.module.css';

type ChangeKind = 'gainView' | 'gainCalibrate' | 'upgradeCalibrate' | 'loseCalibrate' | 'loseView';

const KIND_LABELS: Record<ChangeKind, string> = {
  gainView: 'Passa a visualizar',
  gainCalibrate: 'Passa a calibrar',
  upgradeCalibrate: 'Passa a calibrar (visualização mantida)',
  loseCalibrate: 'Deixa de calibrar (visualização mantida)',
  loseView: 'Deixa de visualizar',
};

const KIND_ORDER: ChangeKind[] = ['gainCalibrate', 'upgradeCalibrate', 'gainView', 'loseCalibrate', 'loseView'];
const ROLES: ShareRole[] = ['self', 'leader', 'coleader', 'indirect'];
/** Nomes listados por linha antes do "e mais N". */
const NAME_LIMIT = 3;

function kindOf(change: AccessChange): ChangeKind {
  if (change.after === 'none') return 'loseView';
  if (change.before === 'none') return change.after === 'calibrate' ? 'gainCalibrate' : 'gainView';
  return change.after === 'calibrate' ? 'upgradeCalibrate' : 'loseCalibrate';
}

function namesLabel(names: string[]): string {
  if (names.length <= NAME_LIMIT) {
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names.join('');
  }
  return `${names.slice(0, NAME_LIMIT).join(', ')} e mais ${names.length - NAME_LIMIT}`;
}

function flagsLabel(share: AdminShare | undefined): string {
  if (!share?.view) return 'Sem acesso';
  const parts = ['Ver'];
  if (share.edit) parts.push('Editar');
  if (share.calibrate) parts.push('Calibrar');
  return parts.join(', ');
}

interface ShareReviewProps {
  changes: AccessChange[];
  ruleBefore: ShareRow;
  ruleAfter: ShareRow;
  exceptionCount: number;
  adminsBefore: Record<string, AdminShare>;
  adminsAfter: Record<string, AdminShare>;
}

/** Revisão · números, regra alterada e pessoas afetadas, contando pessoas reais. */
export function ShareReview({
  changes,
  ruleBefore,
  ruleAfter,
  exceptionCount,
  adminsBefore,
  adminsAfter,
}: ShareReviewProps) {
  const byPerson = new Map<string, { person: Person; changes: AccessChange[] }>();
  for (const change of changes) {
    const entry = byPerson.get(change.person.id) ?? { person: change.person, changes: [] };
    entry.changes.push(change);
    byPerson.set(change.person.id, entry);
  }
  const people = [...byPerson.values()];
  const gaining = people.filter((entry) => entry.changes.some((change) => change.before === 'none')).length;
  const losing = people.filter((entry) => entry.changes.some((change) => change.after === 'none')).length;
  const ruleChanges = ROLES.filter((role) => ruleBefore[role] !== ruleAfter[role]);
  const adminChanges = ADMINS.filter(
    (admin) => flagsLabel(adminsBefore[admin.id]) !== flagsLabel(adminsAfter[admin.id]),
  );

  if (people.length === 0 && adminChanges.length === 0 && ruleChanges.length === 0) {
    return (
      <div className={styles.tabBody}>
        <EmptyState
          icon={<Icon name="check-circle" size={24} />}
          title="Nenhuma mudança no compartilhamento"
          subtitle="As configurações atuais são iguais às já salvas."
        />
      </div>
    );
  }

  return (
    <div className={styles.tabBody}>
      <div className={styles.reviewMetrics}>
        <div className={styles.metric}>
          <span className={`${styles.metricValue} ${styles.metricGain}`}>+{gaining}</span>
          <span className={styles.metricLabel}>
            {gaining === 1 ? 'pessoa passa a ter acesso' : 'pessoas passam a ter acesso'}
          </span>
        </div>
        <div className={styles.metric}>
          <span className={`${styles.metricValue} ${losing > 0 ? styles.metricLose : ''}`}>
            {losing > 0 ? `−${losing}` : '0'}
          </span>
          <span className={styles.metricLabel}>
            {losing === 1 ? 'pessoa deixa de ter acesso' : 'pessoas deixam de ter acesso'}
          </span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricValue}>{exceptionCount}</span>
          <span className={styles.metricLabel}>{exceptionCount === 1 ? 'exceção' : 'exceções'}</span>
        </div>
      </div>

      {ruleChanges.length > 0 && (
        <div className={styles.reviewSection}>
          <span className={styles.reviewAdminsTitle}>Regra alterada</span>
          <ul className={styles.reviewList}>
            {ruleChanges.map((role) => (
              <li key={role} className={styles.ruleChange}>
                <span className={styles.ruleChangeLabel}>{ROLE_LABELS[role]}</span>
                <Tag size="sm">{ACCESS_LABELS[ruleBefore[role]]}</Tag>
                <ArrowRight size={16} aria-hidden="true" className={styles.ruleChangeArrow} />
                <Tag size="sm" color="brand">
                  {ACCESS_LABELS[ruleAfter[role]]}
                </Tag>
              </li>
            ))}
          </ul>
        </div>
      )}

      {people.length > 0 && (
        <div className={styles.reviewSection}>
          <span className={styles.reviewAdminsTitle}>Pessoas afetadas</span>
          <ul className={styles.reviewList}>
            {people.map(({ person, changes: personChanges }) => (
              <li key={person.id} className={styles.reviewItem}>
                <AvatarLabelGroup
                  size="sm"
                  initials={initialsOf(person.name)}
                  src={photoSrc(person.photo)}
                  title={person.name}
                  supportingText={person.jobTitle}
                />
                <div className={styles.reviewKinds}>
                  {KIND_ORDER.map((kind) => {
                    const names = personChanges
                      .filter((change) => kindOf(change) === kind)
                      .map((change) =>
                        change.evaluatee.id === person.id ? 'o próprio resultado' : change.evaluatee.name,
                      );
                    if (names.length === 0) return null;
                    return (
                      <p key={kind} className={styles.reviewKind}>
                        <span className={kind === 'loseView' ? styles.reviewLose : styles.reviewGain}>
                          {KIND_LABELS[kind]}
                        </span>
                        {` ${namesLabel(names)}`}
                      </p>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {adminChanges.length > 0 && (
        <div className={styles.reviewSection}>
          <span className={styles.reviewAdminsTitle}>
            Administradores · {countLabel(adminChanges.length, 'alterado', 'alterados')}
          </span>
          {adminChanges.map((admin) => (
            <p key={admin.id} className={styles.reviewKind}>
              {`${admin.name}: ${flagsLabel(adminsBefore[admin.id])} → ${flagsLabel(adminsAfter[admin.id])}`}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
