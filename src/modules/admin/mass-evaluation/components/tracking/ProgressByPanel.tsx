import { useState, type ReactNode } from 'react';
import { Briefcase, Building2, ChevronDown, Download, Layers, MapPin, Network, Search, Signal, UserRound } from 'lucide-react';
import {
  Button,
  DropdownMenu,
  HelpIcon,
  Input,
  Pagination,
  Sheet,
  Table,
  Tabs,
  type TableColumn,
} from '@smartleader/ui';

import { useToast } from '../../../../../hooks/useToast';
import { findEmployee } from '../../data/employees';
import type { StructureField } from '../../rules/automation';
import { entityScore, evaluatedScore, formatNote, formatPercent } from '../../rules/scoring';
import {
  progressByField,
  progressByLeader,
  type GroupProgressRow,
  type LeaderProgressRow,
} from '../../rules/tracking';
import type { Employee, MassEvaluation } from '../../types';
import styles from '../../styles/tracking.module.css';
import { PersonCell } from '../participants/PersonCell';
import { ProgressTag } from './ProgressTag';

type Grouping = 'leader' | StructureField;

const GROUPINGS: { id: Grouping; label: string; column: string; plural: string; icon: ReactNode }[] = [
  { id: 'leader', label: 'Líder', column: 'Avaliador', plural: 'líderes', icon: <UserRound size={16} /> },
  { id: 'jobRole', label: 'Cargo', column: 'Função', plural: 'cargos', icon: <Briefcase size={16} /> },
  { id: 'department', label: 'Área', column: 'Área', plural: 'áreas', icon: <Layers size={16} /> },
  { id: 'unit', label: 'Unidade', column: 'Unidade', plural: 'unidades', icon: <Building2 size={16} /> },
  { id: 'regional', label: 'Regional', column: 'Regional', plural: 'regionais', icon: <MapPin size={16} /> },
  { id: 'board', label: 'Diretoria', column: 'Diretoria', plural: 'diretorias', icon: <Network size={16} /> },
  {
    id: 'jobLevel',
    label: 'Nível de Cargo',
    column: 'Nível de Cargo',
    plural: 'níveis de cargo',
    icon: <Signal size={16} />,
  },
];

const PAGE_SIZE = 10;
const EXPORT_TOAST = 'Seu arquivo está sendo gerado! Você será notificado quando estiver pronto para download.';

function paginate<T>(rows: T[], page: number): { rows: T[]; totalPages: number; page: number } {
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  return { rows: rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE), totalPages, page: current };
}

interface ProgressByPanelProps {
  evaluation: MassEvaluation;
  manager: boolean;
}

/* "Progresso por" (`BulkEvaluationPrgressByPanel`) · o admin escolhe o
   agrupamento; o líder vê só "Meu Progresso e da Minha Equipe". */
export function ProgressByPanel({ evaluation, manager }: ProgressByPanelProps) {
  const toast = useToast();
  const [grouping, setGrouping] = useState<Grouping>('leader');
  const [page, setPage] = useState(1);
  const [evaluatorDetail, setEvaluatorDetail] = useState<Employee | null>(null);
  const [groupDetail, setGroupDetail] = useState<GroupProgressRow | null>(null);

  const meta = GROUPINGS.find((g) => g.id === grouping) ?? GROUPINGS[0];
  const effective: Grouping = manager ? grouping : 'leader';

  const leaderColumns: TableColumn<LeaderProgressRow>[] = [
    {
      key: 'evaluator',
      header: 'Avaliador',
      render: (r) => (
        <div className={styles.cellStack}>
          <PersonCell employee={r.evaluator} />
          <span className={styles.cellHint}>Total de avaliados: {String(r.totalEvaluated).padStart(2, '0')}</span>
        </div>
      ),
    },
    { key: 'leader', header: 'Líder', render: (r) => (r.leader ? <PersonCell employee={r.leader} /> : '--') },
    { key: 'unit', header: 'Unidade', render: (r) => r.evaluator.unit ?? 'Sem unidade' },
    { key: 'status', header: 'Status', render: (r) => <ProgressTag status={r.status} /> },
    {
      key: 'note',
      header: (
        <span className={styles.headerWithHelp}>
          Nota Média
          <HelpIcon
            size={14}
            text="Nota Média"
            supportingText="A nota apresentada pode não ser exibida ou ser uma média parcial devido a restrições de visibilidade"
          />
        </span>
      ),
      align: 'right',
      render: (r) => formatNote(r.averageNote),
    },
    { key: 'percentage', header: 'Percentual', align: 'right', render: (r) => formatPercent(r.averagePercentage) },
  ];

  const groupColumns: TableColumn<GroupProgressRow>[] = [
    {
      key: 'name',
      header: meta.column,
      render: (r) => (
        <div className={styles.groupCell}>
          <span className={styles.engagementCircle}>{r.engagement}%</span>
          <div className={styles.cellStack}>
            <span className={styles.cellStrong}>{r.label}</span>
            <span className={styles.cellHint}>Total de Colaboradores: {r.totalEvaluated}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'done',
      header: 'Finalizados / QTD Total',
      render: (r) => (
        <div className={styles.cellStack}>
          <span className={styles.cellStrong}>Finalizadas</span>
          <span className={styles.cellHint}>
            {r.done} de {r.total} avaliações
          </span>
        </div>
      ),
    },
    { key: 'result', header: 'Resultado', align: 'right', render: (r) => formatNote(r.note) },
    { key: 'average', header: 'Média', align: 'right', render: (r) => formatPercent(r.percentage) },
    { key: 'scale', header: 'Escala', render: (r) => r.scaleName ?? '--' },
    {
      key: 'detail',
      header: 'Detalhar',
      align: 'center',
      render: (r) => (
        <Button size="sm" variant="tertiary" iconOnly aria-label={`Detalhar ${r.label}`} onClick={() => setGroupDetail(r)}>
          <Search size={16} />
        </Button>
      ),
    },
  ];

  const leaderRows = effective === 'leader' ? paginate(progressByLeader(evaluation, findEmployee), page) : null;
  const groupRows = effective !== 'leader' ? paginate(progressByField(evaluation, effective, findEmployee), page) : null;
  const pager = leaderRows ?? groupRows;

  return (
    <section className={styles.panel}>
      <header className={styles.panelHeader}>
        {manager ? (
          <DropdownMenu
            trigger={
              <span className={styles.panelTitleButton}>
                Progresso por {meta.label}
                <ChevronDown size={18} />
              </span>
            }
            items={GROUPINGS.map((g) => ({
              id: g.id,
              label: g.label,
              icon: g.icon,
              onSelect: () => {
                setGrouping(g.id);
                setPage(1);
              },
            }))}
          />
        ) : (
          <h2 className={styles.panelTitle}>Meu Progresso e da Minha Equipe</h2>
        )}
        <HelpIcon
          size={16}
          text={effective === 'leader' ? 'Avaliadores' : meta.label}
          supportingText={
            effective === 'leader'
              ? 'As informações mostradas na lista se referem a dados das avaliações oferecidas e não às recebidas.'
              : `As informações são de ${meta.plural} que têm resultados de avaliação.`
          }
        />
        <span className={styles.spacer} />
        {effective !== 'leader' && (
          <Button size="sm" variant="secondary" iconLeading={<Download size={16} />} onClick={() => toast.show({ message: EXPORT_TOAST })}>
            Exportar
          </Button>
        )}
      </header>

      {leaderRows && (
        <Table
          columns={leaderColumns}
          data={leaderRows.rows}
          rowKey={(r) => r.evaluator.id}
          onRowClick={(r) => setEvaluatorDetail(r.evaluator)}
        />
      )}
      {groupRows && <Table columns={groupColumns} data={groupRows.rows} rowKey="key" />}
      {pager && pager.totalPages > 1 && (
        <Pagination page={pager.page} totalPages={pager.totalPages} onPageChange={setPage} />
      )}

      {evaluatorDetail && (
        <EvaluatorEvaluatedsSheet
          evaluation={evaluation}
          evaluator={evaluatorDetail}
          onClose={() => setEvaluatorDetail(null)}
        />
      )}
      {groupDetail && (
        <GroupDetailSheet evaluation={evaluation} group={groupDetail} onClose={() => setGroupDetail(null)} />
      )}
    </section>
  );
}

/* Clique numa linha da tabela de líder (`EvaluatorReviewDetailDrawer`). */
function EvaluatorEvaluatedsSheet({
  evaluation,
  evaluator,
  onClose,
}: {
  evaluation: MassEvaluation;
  evaluator: Employee;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase('pt-BR');
  const rows = evaluation.relationships
    .filter((r) => r.evaluatorId === evaluator.id)
    .map((r) => findEmployee(r.evaluatedId))
    .filter((e): e is Employee => e !== undefined && (!term || e.name.toLocaleLowerCase('pt-BR').includes(term)));

  const columns: TableColumn<Employee>[] = [
    { key: 'name', header: 'Avaliado', render: (e) => <PersonCell employee={e} /> },
    { key: 'role', header: 'Cargo', render: (e) => e.jobRole },
    { key: 'level', header: 'Nível de Cargo', render: (e) => e.jobLevel },
    { key: 'department', header: 'Áreas', render: (e) => e.department },
    { key: 'board', header: 'Diretoria', render: (e) => e.board },
  ];

  return (
    <Sheet open onClose={onClose} size="lg" title={evaluator.name} description="Avaliador">
      <div className={styles.sheetStack}>
        <Input
          size="sm"
          placeholder="Procurar colaboradores"
          iconLeading={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Table columns={columns} data={rows} rowKey="id" size="sm" />
      </div>
    </Sheet>
  );
}

type GroupTab = 'Pessoas' | 'Competências';

interface CompetenceRow {
  id: string;
  name: string;
  score: ReturnType<typeof entityScore>;
}

/* "Detalhar" de um agrupamento (`BulkEvaluationReviewDetailModal`). */
function GroupDetailSheet({
  evaluation,
  group,
  onClose,
}: {
  evaluation: MassEvaluation;
  group: GroupProgressRow;
  onClose: () => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<GroupTab>('Pessoas');
  const scoped: MassEvaluation = {
    ...evaluation,
    relationships: evaluation.relationships.filter((r) => group.evaluatedIds.includes(r.evaluatedId)),
  };

  const people = group.evaluatedIds
    .map((id) => ({ employee: findEmployee(id), score: evaluatedScore(scoped, id) }))
    .filter((p): p is { employee: Employee; score: ReturnType<typeof evaluatedScore> } => p.employee !== undefined);

  const competences: CompetenceRow[] = scoped.competences.map((c) => ({
    id: c.id,
    name: c.name,
    score: entityScore(scoped, c),
  }));

  return (
    <Sheet
      open
      onClose={onClose}
      size="lg"
      title={group.label}
      actions={
        <>
          <Button variant="secondary" iconLeading={<Download size={16} />} onClick={() => toast.show({ message: EXPORT_TOAST })}>
            Exportar
          </Button>
          <Button variant="primary" onClick={onClose}>
            Fechar
          </Button>
        </>
      }
    >
      <div className={styles.sheetStack}>
        <Tabs
          items={[{ label: 'Pessoas' }, { label: 'Competências' }]}
          value={tab}
          onChange={(label) => setTab(label === 'Competências' ? 'Competências' : 'Pessoas')}
        />
        {tab === 'Pessoas' ? (
          <Table
            size="sm"
            rowKey={(p) => p.employee.id}
            data={people}
            columns={[
              { key: 'name', header: 'Colaborador', render: (p) => <PersonCell employee={p.employee} /> },
              { key: 'final', header: 'Nota final', align: 'right', render: (p) => formatNote(p.score?.final) },
              { key: 'pct', header: 'Percentual', align: 'right', render: (p) => formatPercent(p.score?.percentage) },
              { key: 'scale', header: 'Escala', render: (p) => p.score?.scale?.name ?? '--' },
            ]}
          />
        ) : (
          <Table
            size="sm"
            rowKey="id"
            data={competences}
            columns={[
              { key: 'name', header: 'Competência', render: (c) => c.name },
              { key: 'avg', header: 'Média', align: 'right', render: (c) => formatNote(c.score?.average) },
              { key: 'final', header: 'Nota final', align: 'right', render: (c) => formatNote(c.score?.final) },
              { key: 'pct', header: 'Percentual', align: 'right', render: (c) => formatPercent(c.score?.percentage) },
              { key: 'scale', header: 'Escala', render: (c) => c.score?.scale?.name ?? '--' },
            ]}
          />
        )}
      </div>
    </Sheet>
  );
}
