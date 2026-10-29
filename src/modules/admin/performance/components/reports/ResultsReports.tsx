import type { To } from 'react-router';
import { useMemo, useState } from 'react';
import { Badge, EmptyState, Icon, Input, Sheet, Table, type SortChange, type TableColumn } from '@smartleader/ui';
import { type EvaluationRow, type ReportPerson, type SignatureRow } from '../../data/reports';
import {
  COMPETENCY_ORDER_LABELS,
  GROUPING_LABELS,
  REPORT_ACCESS,
  competencySummaries,
  formatDateTime,
  formatDeviation,
  formatNumber,
  groupResults,
  matchesText,
  paginate,
  percentOf,
  scaleOf,
  sortCompetencies,
  type CompetencyOrder,
  type CompetencySummary,
  type GroupResult,
  type GroupingDimension,
} from '../../rules/reports';
import type { CompetencyResult } from '../../data/reports';
import { Stat } from './EvaluationsReport';
import { FilterPill, PercentBar, PersonCell, ReportPagination, ReportShell, ScaleTag } from './ReportShell';
import styles from './Reports.module.css';

interface CommonProps {
  backTo: To;
  showAccessTag: boolean;
}

/* ---------- Resultados por agrupamento ---------- */

type GroupSortKey = 'name' | 'engagement' | 'note' | 'scale' | 'percent';

const DIMENSION_OPTIONS = (Object.keys(GROUPING_LABELS) as GroupingDimension[]).map((value) => ({
  value,
  label: GROUPING_LABELS[value],
}));

function isDimension(value: string): value is GroupingDimension {
  return value in GROUPING_LABELS;
}

function isGroupSortKey(value: string): value is GroupSortKey {
  return ['name', 'engagement', 'note', 'scale', 'percent'].includes(value);
}

function sortGroups(rows: GroupResult[], key: GroupSortKey, direction: 'asc' | 'desc'): GroupResult[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (key === 'name' || key === 'scale')
      return factor * String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'pt-BR');
    return factor * ((a[key] ?? -1) - (b[key] ?? -1));
  });
}

/**
 * Resultados por agrupamento (`GroupingResultsReport.vue`, só admin) · nota
 * média, percentual e engajamento por recorte. Ordena no cliente (padrão
 * Percentual decrescente) e a linha abre as pessoas do grupo.
 */
export function GroupingResultsReport({
  rows,
  backTo,
  showAccessTag,
}: CommonProps & { rows: readonly EvaluationRow[] }) {
  const [query, setQuery] = useState('');
  const [dimension, setDimension] = useState<GroupingDimension>('unit');
  const [sort, setSort] = useState<{ key: GroupSortKey; direction: 'asc' | 'desc' }>({
    key: 'percent',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);
  const [opened, setOpened] = useState<GroupResult | null>(null);

  const groups = useMemo(
    () =>
      sortGroups(
        groupResults(rows, dimension).filter((group) => matchesText(group.name, query)),
        sort.key,
        sort.direction,
      ),
    [rows, dimension, query, sort],
  );
  const pageData = paginate(groups, page);

  function handleSort({ key, direction }: SortChange) {
    if (!isGroupSortKey(key)) return;
    /* Coluna nova: número começa decrescente, texto crescente · nunca fica sem ordem. */
    const next = direction ?? (key === 'name' || key === 'scale' ? 'asc' : 'desc');
    setSort({ key, direction: next });
  }

  const columns: TableColumn<GroupResult>[] = [
    { key: 'name', header: GROUPING_LABELS[dimension], sortable: true, render: (row) => row.name || 'Sem grupo' },
    {
      key: 'engagement',
      header: 'Engajamento',
      sortable: true,
      align: 'right',
      render: (row) => (row.engagement === null ? '—' : `${Math.round(row.engagement)}%`),
    },
    {
      key: 'note',
      header: 'Nota média',
      sortable: true,
      align: 'right',
      render: (row) => <span className={styles.num}>{formatNumber(row.note)}</span>,
    },
    { key: 'scale', header: 'Escala', sortable: true, render: (row) => <ScaleTag label={row.scale} /> },
    { key: 'percent', header: 'Percentual', sortable: true, render: (row) => <PercentBar value={row.percent} /> },
  ];

  return (
    <ReportShell
      backTo={backTo}
      title="Resultados por agrupamento"
      audience={showAccessTag ? REPORT_ACCESS['grouping-results'] : undefined}
      search={{
        value: query,
        placeholder: 'Buscar por grupo...',
        onChange: (value) => {
          setQuery(value);
          setPage(1);
        },
      }}
      pills={
        <FilterPill
          id="report-dimension"
          label="Agrupar por"
          value={dimension}
          options={DIMENSION_OPTIONS}
          onChange={(value) => {
            if (isDimension(value)) setDimension(value);
            setPage(1);
          }}
        />
      }
    >
      <Table
        size="sm"
        columns={columns}
        data={pageData.rows}
        rowKey="id"
        sortKey={sort.key}
        sortDirection={sort.direction}
        onSortChange={handleSort}
        onRowClick={setOpened}
        empty={
          <EmptyState icon={<Icon name="pie-chart-03" size={24} />} title="Nenhum grupo com resultados de avaliação." />
        }
        pagination={
          <ReportPagination
            total={groups.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
      <GroupDrill group={opened} dimension={dimension} rows={rows} onClose={() => setOpened(null)} />
    </ReportShell>
  );
}

function GroupDrill({
  group,
  dimension,
  rows,
  onClose,
}: {
  group: GroupResult | null;
  dimension: GroupingDimension;
  rows: readonly EvaluationRow[];
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const people = (group?.people ?? [])
    .filter((person) => matchesText(person.name, query))
    .map((person) => {
      const note = rows.find((row) => row.evaluated.id === person.id)?.finalNote ?? null;
      return { person, note, percent: note === null ? null : percentOf(note) };
    })
    .sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1));

  return (
    <Sheet
      open={group !== null}
      onClose={() => {
        setQuery('');
        onClose();
      }}
      size="2xl"
      title={group?.name}
      description={group ? `${GROUPING_LABELS[dimension]} · ${group.people.length} avaliados` : undefined}
    >
      {group && (
        <div className={styles.drill}>
          <div className={styles.stats}>
            <Stat label="Nota média" value={formatNumber(group.note)} />
            <Stat
              label="Percentual"
              value={group.percent === null ? '—' : `${group.percent.toFixed(2).replace('.', ',')}%`}
            />
            <Stat label="Escala" value={group.scale ?? '—'} />
            <Stat label="Com resultado consolidado" value={`${group.withResult} de ${group.people.length}`} />
          </div>
          <div className={styles.drillFilters}>
            <DrillSearch value={query} placeholder="Pesquise por pessoa..." onChange={setQuery} />
          </div>
          <Table
            size="sm"
            columns={[
              {
                key: 'person',
                header: 'Avaliado',
                render: (row) => (
                  <span className={styles.competencyHeader}>
                    <PersonCell person={row.person} sub={row.person.jobRole} />
                    {!row.person.active && (
                      <Badge size="sm" color="gray">
                        Inativo
                      </Badge>
                    )}
                  </span>
                ),
              },
              {
                key: 'note',
                header: 'Nota',
                align: 'right',
                render: (row) => <span className={styles.num}>{formatNumber(row.note)}</span>,
              },
              { key: 'percent', header: 'Percentual', render: (row) => <PercentBar value={row.percent} /> },
              { key: 'scale', header: 'Escala', render: (row) => <ScaleTag label={scaleOf(row.percent)} /> },
            ]}
            data={people}
            rowKey={(row) => row.person.id}
            empty={
              <EmptyState icon={<Icon name="search-lg" size={24} />} title="Nenhum avaliado encontrado neste grupo." />
            }
          />
        </div>
      )}
    </Sheet>
  );
}

function DrillSearch({
  value,
  placeholder,
  onChange,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className={styles.search}>
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        iconTrailing={<Icon name="search-lg" size={20} />}
      />
    </div>
  );
}

/* ---------- Resultados por competência ---------- */

const ORDER_OPTIONS = (Object.keys(COMPETENCY_ORDER_LABELS) as CompetencyOrder[]).map((value) => ({
  value,
  label: COMPETENCY_ORDER_LABELS[value],
}));

function isOrder(value: string): value is CompetencyOrder {
  return value in COMPETENCY_ORDER_LABELS;
}

function Distribution({ items }: { items: CompetencySummary['distribution'] }) {
  return (
    <span className={styles.distribution}>
      {items.map((item, index) =>
        item.count === 0 ? null : (
          <span
            key={item.label}
            className={`${styles.segment} ${styles[`tone${index}`]}`}
            style={{ flex: Math.max(0.06, item.count) }}
            title={`${item.label}: ${item.count} pessoas`}
          />
        ),
      )}
    </span>
  );
}

function Deviation({ value }: { value: number }) {
  return (
    <span className={`${styles.trend} ${value < 0 ? styles.trendDown : styles.trendUp}`}>
      <Icon name={value < 0 ? 'trend-down-01' : 'trend-up-01'} size={16} />
      {`${Math.abs(value).toFixed(1).replace('.', ',')}pp`}
    </span>
  );
}

/**
 * Resultados por competência (`CompetencyResultsReport.vue`) · da mais crítica
 * para a melhor, com o desvio para a média do ciclo, a distribuição pela escala
 * e a marca da média do ciclo na barra. A linha abre o detalhe da competência.
 */
export function CompetencyResultsReport({
  competencies,
  backTo,
  showAccessTag,
}: CommonProps & { competencies: readonly CompetencyResult[] }) {
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<CompetencyOrder>('lowest');
  const [page, setPage] = useState(1);
  const [opened, setOpened] = useState<CompetencySummary | null>(null);

  const { rows: summaries, cycleAverage } = useMemo(() => competencySummaries(competencies), [competencies]);
  const visible = sortCompetencies(summaries, order).filter((row) => matchesText(row.name, query));
  const pageData = paginate(visible, page);

  const columns: TableColumn<CompetencySummary>[] = [
    { key: 'name', header: 'Competência', render: (row) => row.name },
    {
      key: 'note',
      header: 'Nota média',
      helper: 'Média simples das notas recebidas na competência, no ciclo.',
      align: 'right',
      render: (row) => <span className={styles.num}>{formatNumber(row.note)}</span>,
    },
    {
      key: 'scale',
      header: 'Escala',
      helper: 'Faixa da escala do cliente em que o percentual da competência se enquadra.',
      render: (row) => <ScaleTag label={row.scale} />,
    },
    {
      key: 'deviation',
      header: 'Δ vs. ciclo',
      helper:
        'Diferença em pontos percentuais entre o percentual da competência e a média de todas as competências do ciclo.',
      render: (row) => <Deviation value={row.deviation} />,
    },
    {
      key: 'distribution',
      header: 'Distribuição',
      helper: 'Como as pessoas se espalham pelas faixas da escala, o que a média sozinha esconde.',
      render: (row) => <Distribution items={row.distribution} />,
    },
    {
      key: 'percent',
      header: 'Percentual',
      helper: 'Nota média da competência dividida pelo topo da escala: o quanto do máximo possível ela alcançou.',
      render: (row) => <PercentBar value={row.percent} marker={cycleAverage} />,
    },
  ];

  return (
    <ReportShell
      backTo={backTo}
      title="Resultados por competência"
      subtitle="Resultado de cada competência no ciclo, da mais crítica para a melhor."
      audience={showAccessTag ? REPORT_ACCESS.competencies : undefined}
      search={{
        value: query,
        placeholder: 'Buscar por competência...',
        onChange: (value) => {
          setQuery(value);
          setPage(1);
        },
      }}
      pills={
        <FilterPill
          id="report-order"
          label="Ordenar por"
          value={order}
          options={ORDER_OPTIONS}
          onChange={(value) => {
            if (isOrder(value)) setOrder(value);
            setPage(1);
          }}
        />
      }
    >
      <Table
        size="sm"
        columns={columns}
        data={pageData.rows}
        rowKey="id"
        onRowClick={setOpened}
        empty={
          <EmptyState
            icon={<Icon name="target-04" size={24} />}
            title="Sem competências com resultado"
            subtitle="Quando as avaliações forem finalizadas, o desempenho de cada competência aparece aqui."
          />
        }
        pagination={
          <ReportPagination
            total={visible.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
      <CompetencyDrill row={opened} onClose={() => setOpened(null)} />
    </ReportShell>
  );
}

function CompetencyDrill({ row, onClose }: { row: CompetencySummary | null; onClose: () => void }) {
  const behaviors = row
    ? row.source.behaviors
        .map((behavior) => {
          const percent = percentOf(behavior.note);
          return { ...behavior, percent, deviation: percent - row.percent };
        })
        .sort((a, b) => a.deviation - b.deviation)
    : [];

  return (
    <Sheet
      open={row !== null}
      onClose={onClose}
      size="2xl"
      title={row?.name}
      description={
        row
          ? `Nota média ${formatNumber(row.note)} · ${row.percent.toFixed(1).replace('.', ',')}% · ${formatDeviation(row.deviation)} vs. ciclo`
          : undefined
      }
    >
      {row && (
        <div className={styles.drill}>
          <div className={styles.stats}>
            <Stat label="Nota média" value={formatNumber(row.note)} />
            <Stat label="Percentual" value={`${row.percent.toFixed(2).replace('.', ',')}%`} />
            <Stat label="Δ vs. ciclo" value={formatDeviation(row.deviation)} />
            <Stat label="Avaliados" value={String(row.people)} />
          </div>
          <section className={styles.drillSection}>
            <h3 className={styles.sectionTitle}>Distribuição pela escala</h3>
            <p className={styles.hint}>Quantidade de pessoas por faixa de escala.</p>
            <Distribution items={row.distribution} />
            <div className={styles.legend}>
              {row.distribution.map((item, index) => (
                <span key={item.label} className={styles.legendItem}>
                  <span className={`${styles.legendDot} ${styles[`tone${index}`]}`} />
                  {item.label} <strong>{item.count}</strong> ({Math.round(item.percent)}%)
                </span>
              ))}
            </div>
          </section>
          {behaviors.length > 0 && (
            <section className={styles.drillSection}>
              <h3 className={styles.sectionTitle}>Comportamentos</h3>
              <p className={styles.hint}>
                Do que mais puxa o resultado para baixo ao que mais sustenta. O Δ compara cada comportamento com a média
                da própria competência.
              </p>
              <Table
                size="sm"
                columns={[
                  {
                    key: 'title',
                    header: 'Comportamento',
                    render: (behavior) => (
                      <span className={styles.cellTitle}>
                        {behavior.title}
                        {behavior.description !== '-' && <span className={styles.cellSub}>{behavior.description}</span>}
                      </span>
                    ),
                  },
                  {
                    key: 'percent',
                    header: 'Percentual',
                    render: (behavior) => <PercentBar value={behavior.percent} />,
                  },
                  {
                    key: 'deviation',
                    header: 'Δ vs. competência',
                    render: (behavior) => <Deviation value={behavior.deviation} />,
                  },
                  {
                    key: 'note',
                    header: 'Média',
                    align: 'right',
                    render: (behavior) => <span className={styles.num}>{formatNumber(behavior.note)}</span>,
                  },
                ]}
                data={behaviors}
                rowKey="id"
              />
            </section>
          )}
        </div>
      )}
    </Sheet>
  );
}

/* ---------- Relatório de assinaturas ---------- */

type SignatureScope = SignatureRow['scope'];

/**
 * Relatório de assinaturas (`SignaturesReport.vue`) · Individuais ou
 * Consolidadas, com o comprovante em PDF. Sem ordenação e sem detalhe.
 */
export function SignaturesReport({
  signatures,
  backTo,
  showAccessTag,
}: CommonProps & { signatures: readonly SignatureRow[] }) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SignatureScope>('individual');
  const [page, setPage] = useState(1);

  const visible = signatures.filter(
    (row) => row.scope === scope && matchesText(`${row.signer.name} ${row.evaluated.name}`, query),
  );
  const pageData = paginate(visible, page);
  const sub = (person: ReportPerson) => `${person.jobRole} · ${person.area}`;

  const columns: TableColumn<SignatureRow>[] = [
    { key: 'signer', header: 'Assinante', render: (row) => <PersonCell person={row.signer} sub={sub(row.signer)} /> },
    {
      key: 'evaluated',
      header: 'Avaliado',
      render: (row) => <PersonCell person={row.evaluated} sub={sub(row.evaluated)} />,
    },
    { key: 'document', header: 'Documento', render: (row) => row.evaluated.document },
    { key: 'registry', header: 'Matrícula', render: (row) => row.evaluated.registry },
    { key: 'unit', header: 'Unidade', render: (row) => row.evaluated.unit },
    { key: 'signedAt', header: 'Assinado em', render: (row) => formatDateTime(row.signedAt) },
    {
      key: 'receipt',
      header: 'Comprovante',
      render: () => (
        <span className={styles.receipt}>
          Abrir
          <Icon name="link-external-01" size={14} />
        </span>
      ),
    },
  ];

  return (
    <ReportShell
      backTo={backTo}
      title="Relatório de assinaturas"
      audience={showAccessTag ? REPORT_ACCESS.signatures : undefined}
      search={{
        value: query,
        placeholder: 'Buscar por pessoa...',
        onChange: (value) => {
          setQuery(value);
          setPage(1);
        },
      }}
      pills={
        <FilterPill
          id="report-signature-scope"
          label="Visualizar"
          value={scope}
          options={[
            { value: 'individual', label: 'Individuais' },
            { value: 'consolidated', label: 'Consolidadas' },
          ]}
          onChange={(value) => {
            setScope(value === 'consolidated' ? 'consolidated' : 'individual');
            setPage(1);
          }}
        />
      }
    >
      <Table
        size="sm"
        columns={columns}
        data={pageData.rows}
        rowKey="id"
        empty={
          <EmptyState
            icon={<Icon name="pen-tool-02" size={24} />}
            title="Nenhuma assinatura registrada neste escopo."
          />
        }
        pagination={
          <ReportPagination
            total={visible.length}
            page={pageData.page}
            totalPages={pageData.totalPages}
            onPageChange={setPage}
          />
        }
      />
    </ReportShell>
  );
}
