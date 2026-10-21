import { useMemo, useState } from 'react';
import { Navigate } from 'react-router';
import { Button, ContentContainer, Icon, ModuleHeader } from '@smartleader/ui';
import { useNavigation } from '../../../../hooks/useNavigation';
import { useProfile } from '../../../../hooks/useProfile';
import {
  ACCOUNT_FLAGS,
  fetchEmployees,
  fetchInactivationsByReason,
  fetchStatusComparison,
  fetchTotalCounting,
} from '../data/mock';
import { canViewTurnover, defaultPeriod, resolveStartYear } from '../rules';
import type { ComparisonGrouping, EmployeeListType, PeriodGranularity, TurnoverPeriod } from '../types';
import { EmployeesTable } from '../components/EmployeesTable';
import { InactivationsCard } from '../components/InactivationsCard';
import { PeriodFilter } from '../components/PeriodFilter';
import { StatusComparisonCard } from '../components/StatusComparisonCard';
import { TotalCountCard } from '../components/TotalCountCard';
import styles from './TurnoverView.module.css';

/**
 * Equipe > Turnover · contagem do período, comparativo de status, inativações
 * por tipo e a tabela de inativos/ativos. Releitura do dashboard legado
 * (`ng-app/components/employee/turnover`) sobre o DS 4.0.
 */
export default function TurnoverView() {
  const { currentProfile } = useProfile();
  const { navigateToSub } = useNavigation();
  /* "Hoje" fixo na montagem · decide quais meses já começaram. */
  const [today] = useState(() => new Date());
  const [period, setPeriod] = useState<TurnoverPeriod>(() => defaultPeriod(today));
  const [grouping, setGrouping] = useState<ComparisonGrouping>('period');
  const [granularity, setGranularity] = useState<PeriodGranularity>('month');
  const [chosenStartYear, setChosenStartYear] = useState<number | null>(null);
  const [listType, setListType] = useState<EmployeeListType>('inactive');

  const startYear = resolveStartYear(chosenStartYear, period.year);
  const totals = useMemo(() => fetchTotalCounting(period, today), [period, today]);
  const comparison = useMemo(
    () => fetchStatusComparison({ period, grouping, granularity, startYear }, today),
    [period, grouping, granularity, startYear, today],
  );
  const inactivations = useMemo(() => fetchInactivationsByReason(period, today), [period, today]);
  const employees = useMemo(() => fetchEmployees(listType, period, today), [listType, period, today]);

  if (!canViewTurnover(currentProfile, ACCOUNT_FLAGS.leaderCanViewTurnover)) {
    return <Navigate to="/home" replace />;
  }

  return (
    <div>
      <ModuleHeader
        title="Turnover"
        leading={
          <Button
            variant="link-gray"
            size="sm"
            underline="hover"
            iconLeading={<Icon name="arrow-left" size={16} />}
            onClick={() => navigateToSub('equipe', 'colaboradores')}
          >
            Voltar para Equipe
          </Button>
        }
        titleTrailing={<PeriodFilter period={period} today={today} onApply={setPeriod} />}
      />
      <div className={styles.body}>
        <ContentContainer>
          <div className={styles.sections}>
            <div className={styles.chartsRow}>
              <TotalCountCard data={totals} />
              <StatusComparisonCard
                data={comparison}
                grouping={grouping}
                granularity={granularity}
                startYear={startYear}
                filterYear={period.year}
                onGroupingChange={setGrouping}
                onGranularityChange={setGranularity}
                onStartYearChange={setChosenStartYear}
              />
            </div>
            <hr className={styles.divider} />
            <InactivationsCard data={inactivations} />
            <hr className={styles.divider} />
            <EmployeesTable
              key={`${period.year}-${period.startMonth}-${period.endMonth}`}
              listType={listType}
              employees={employees}
              profile={currentProfile}
              onListTypeChange={setListType}
            />
          </div>
        </ContentContainer>
      </div>
    </div>
  );
}
