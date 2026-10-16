import { Button, Icon, ProgressBar, Table, Tag, type TableColumn } from '@smartleader/ui';
import type { StepProgressRow } from '../../data/dashboard';
import { honestPercent } from '../../rules/dashboard';
import { BlockCard } from './BlockCard';
import styles from './Dashboard.module.css';

/* Cor fixa por posição da etapa, em ciclo, como no legado (01 cinza, 02 vermelho…). */
const STEP_COLORS = ['gray', 'error', 'brand', 'purple', 'success'] as const;

interface StepProgressCardProps {
  steps: readonly StepProgressRow[];
  /** Coluna Lembrar · só o admin dispara lembrete. */
  canRemind: boolean;
}

/** "Progresso por etapa" · concluídas e pendentes em cada etapa do workflow. */
export function StepProgressCard({ steps, canRemind }: StepProgressCardProps) {
  const columns: TableColumn<StepProgressRow>[] = [
    {
      key: 'step',
      header: 'Etapa',
      render: (row, index) => (
        <div className={styles.person}>
          <Tag size="sm" color={STEP_COLORS[index % STEP_COLORS.length]}>
            {String(index + 1).padStart(2, '0')}
          </Tag>
          <span className={styles.primaryText}>{row.name}</span>
        </div>
      ),
    },
    {
      key: 'completed',
      header: 'Concluíram',
      helper: 'Avaliações já concluídas em cada etapa.',
      width: '15%',
      render: (row) => (
        <div className={styles.stack}>
          <span className={styles.primaryText}>{row.completed}</span>
          <span className={styles.secondaryText}>de {row.expected}</span>
        </div>
      ),
    },
    {
      key: 'progress',
      header: 'Progresso',
      helper: 'Percentual de avaliações concluídas em cada etapa em relação ao total esperado na etapa.',
      width: '24%',
      render: (row) => {
        const percent = honestPercent(row.completed, row.expected);
        return (
          <div className={styles.progressCell}>
            <ProgressBar value={percent} label={`Progresso de ${row.name}`} />
            <span>{percent}%</span>
          </div>
        );
      },
    },
    {
      key: 'pending',
      header: 'Pendentes',
      helper: 'Avaliações pendentes em cada etapa.',
      width: '15%',
      render: (row) => (
        <div className={styles.stack}>
          <span className={styles.primaryText}>{row.expected - row.completed}</span>
          <span className={styles.secondaryText}>de {row.expected}</span>
        </div>
      ),
    },
    ...(canRemind
      ? [
          {
            key: 'remind',
            header: 'Lembrar',
            align: 'center' as const,
            width: 88,
            render: (row: StepProgressRow) =>
              row.expected - row.completed > 0 ? (
                <Button
                  size="sm"
                  variant="tertiary"
                  iconOnly
                  aria-label={`Lembrar pendentes de ${row.name}`}
                  title="Lembrar pendentes desta etapa"
                >
                  <Icon name="bell-01" size={16} />
                </Button>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <BlockCard
      id="dashboard-step-progress"
      title="Progresso por etapa"
      subtitle="Acompanhe o que já foi concluído e o que está pendente em cada etapa do workflow."
    >
      <Table size="sm" columns={columns} data={[...steps]} rowKey="id" />
    </BlockCard>
  );
}
