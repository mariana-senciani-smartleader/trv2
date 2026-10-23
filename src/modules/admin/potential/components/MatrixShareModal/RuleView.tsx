import { Button, SegmentedControl, Tag, Toggle } from '@smartleader/ui';
import type { SegmentedOption } from '@smartleader/ui';
import { CornerDownRight, User, UserCheck, Users, UsersRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { PEOPLE } from '../../data/people';
import {
  ACCESS_LABELS,
  ROLE_LABELS,
  countLabel,
  roleCoverage,
  type Access,
  type ShareRole,
  type ShareRow,
} from '../../rules/share';
import styles from './MatrixShareModal.module.css';

const ROLES: ShareRole[] = ['self', 'leader', 'coleader', 'indirect'];

const ROLE_ICONS: Record<ShareRole, ReactNode> = {
  self: <User size={20} />,
  leader: <UserCheck size={20} />,
  coleader: <Users size={20} />,
  indirect: <UsersRound size={20} />,
};

const FULL_OPTIONS: SegmentedOption<Access>[] = (['none', 'view', 'calibrate'] as const).map((value) => ({
  value,
  label: ACCESS_LABELS[value],
}));
const SELF_OPTIONS: SegmentedOption<Access>[] = (['none', 'view'] as const).map((value) => ({
  value,
  label: ACCESS_LABELS[value],
}));

function roleHint(role: ShareRole, skipWithoutResult: boolean): string {
  const { holders, evaluateeCount } = roleCoverage(role, { skipWithoutResult });
  const scope = `Aplica-se a ${countLabel(evaluateeCount, 'avaliado', 'avaliados')}`;
  if (role === 'self') return `Cada avaliado acessa o próprio resultado no perfil. ${scope}.`;
  if (role === 'leader') return `${scope}, com ${countLabel(holders.length, 'líder direto', 'líderes diretos')}.`;
  if (role === 'coleader') return `${scope}, com ${countLabel(holders.length, 'colíder', 'colíderes')}.`;
  return `Até 3 níveis acima do líder direto. ${scope}, com ${countLabel(holders.length, 'líder indireto', 'líderes indiretos')}.`;
}

function joinNames(names: string[]): string {
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}` : names.join('');
}

interface RuleViewProps {
  rule: ShareRow;
  skipWithoutResult: boolean;
  exceptionCount: number;
  exceptionNames: string[];
  onRuleChange: (role: ShareRole, access: Access) => void;
  onSkipWithoutResultChange: (value: boolean) => void;
  onOpenExceptions: () => void;
}

/** Regra para todos os avaliados · um controle por papel. Quem recebe o acesso fica na aba Por pessoa. */
export function RuleView({
  rule,
  skipWithoutResult,
  exceptionCount,
  exceptionNames,
  onRuleChange,
  onSkipWithoutResultChange,
  onOpenExceptions,
}: RuleViewProps) {
  const withoutResult = PEOPLE.filter((person) => !person.hasResult).length;
  return (
    <div className={styles.ruleMain}>
      <div className={styles.sectionHead}>
        <h3 className={styles.sectionTitle}>Regra para todos os avaliados</h3>
        <p className={styles.lead}>
          Cada pessoa acessa somente o resultado dos avaliados vinculados a ela. Acessos diferentes da regra são
          definidos em Exceções.
        </p>
      </div>

      <div className={styles.card}>
        {ROLES.map((role) => (
          <div key={role} className={styles.roleRow}>
            <span className={styles.roleIcon} aria-hidden="true">
              {ROLE_ICONS[role]}
            </span>
            <div className={styles.roleText}>
              <span className={styles.roleLabel}>{ROLE_LABELS[role]}</span>
              <span className={styles.roleHint}>{roleHint(role, skipWithoutResult)}</span>
            </div>
            <SegmentedControl<Access>
              ariaLabel={ROLE_LABELS[role]}
              options={role === 'self' ? SELF_OPTIONS : FULL_OPTIONS}
              value={rule[role]}
              onChange={(access) => onRuleChange(role, access)}
            />
          </div>
        ))}
      </div>

      <div className={`${styles.card} ${styles.cardPadded}`}>
        <Toggle
          size="sm"
          checked={skipWithoutResult}
          onChange={onSkipWithoutResultChange}
          label="Avaliados sem resultado fora do compartilhamento"
          supportingText={`${countLabel(withoutResult, 'avaliado não possui', 'avaliados não possuem')} resultado em nenhum eixo.`}
        />
      </div>

      <div className={`${styles.card} ${styles.cardPadded} ${styles.exceptionsCard}`}>
        <div className={styles.roleText}>
          <span className={styles.roleLabel}>
            Exceções
            {exceptionCount > 0 && (
              <Tag size="sm" color="brand">
                {countLabel(exceptionCount, 'avaliado', 'avaliados')}
              </Tag>
            )}
          </span>
          <span className={styles.roleHint}>
            {exceptionCount === 0
              ? 'Todos os avaliados seguem a regra.'
              : `${joinNames(exceptionNames)} ${exceptionCount === 1 ? 'possui' : 'possuem'} acesso diferente da regra.`}
          </span>
        </div>
        <div className={styles.cardAction}>
          <Button variant="secondary" size="sm" iconLeading={<CornerDownRight size={16} />} onClick={onOpenExceptions}>
            Gerenciar exceções
          </Button>
        </div>
      </div>
    </div>
  );
}
