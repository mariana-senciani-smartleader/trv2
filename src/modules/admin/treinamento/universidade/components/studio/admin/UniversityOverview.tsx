import type { CSSProperties, ReactNode } from 'react'
import {
  BarChart,
  Button,
  EmptyState,
  HorizontalBarChart,
  LineChart,
  SemicircleGauge,
} from '@smartleader/ui'
import { Info } from 'lucide-react'
import {
  fmt,
  money,
  pct,
  ratio,
  reportingMonths,
  reportScope,
  reportTable,
} from '../../../lib/studio/university-reporting'
import type {
  ReportId,
  UniversityReportData,
} from '../../../lib/studio/university-reporting'
import type { LearningFilter } from '../../../lib/studio/learning-analytics'
import styles from './UniversityAdmin.module.css'

function Card({
  title,
  value,
  note,
  children,
  extra,
  className = '',
  help,
}: {
  title: string
  value?: string
  note?: string
  children: ReactNode
  extra?: ReactNode
  className?: string
  help?: string
}) {
  return (
    <section className={styles.chartCard + ' ' + className}>
      <div className={styles.cardTitle}>
        <h3>
          {title}{' '}
          <span
            title={
              help ??
              'Indicador do recorte selecionado, com base demonstrativa.'
            }
          >
            <Info size={12} />
          </span>
        </h3>
        {extra}
      </div>
      {value && <strong className={styles.chartValue}>{value}</strong>}
      {note && <p className={styles.cardNote}>{note}</p>}
      {children}
    </section>
  )
}
export function UniversityOverview({
  data,
  filter,
  onReport,
  params,
  change,
}: {
  data: UniversityReportData
  filter: LearningFilter
  onReport: (id: ReportId, sort?: string) => void
  params: Pick<URLSearchParams, 'get'>
  change: (patch: Record<string, string | null>) => void
}) {
  const group = params.get('group') === 'academy' ? 'academy' : 'area'
  const presenceGroup =
    params.get('presenceGroup') === 'academy' ? 'academy' : 'area'
  const setGroup = (value: string) => change({ group: value })
  const setPresenceGroup = (value: string) => change({ presenceGroup: value })
  const s = reportScope(data, filter),
    months = reportingMonths(data, filter),
    labels = months.map((m) => m.label)
  const contentRows = reportTable(data, filter, 'conteudos').rows
  const trailRows = reportTable(data, filter, 'trilhas').rows
  const trailCounts = {
    total: trailRows.reduce((n, r) => n + Number(r.assigned), 0),
    completed: trailRows.reduce((n, r) => n + Number(r.completed), 0),
    progress: trailRows.reduce((n, r) => n + Number(r.progress), 0),
    pending: trailRows.reduce((n, r) => n + Number(r.pending), 0),
  }
  const present = s.presences.filter((p) => p.present)
  const presenceGroups = (
    presenceGroup === 'academy'
      ? s.academies.map((a) => ({
          label: a.name,
          records: s.presences.filter(
            (p) =>
              a.contentIds.includes(p.contentId) &&
              a.eligiblePersonIds.includes(p.personId)
          ),
        }))
      : [...new Set(data.learning.people.map((p) => p.area))].map((area) => ({
          label: area,
          records: s.presences.filter((p) =>
            data.learning.people.some(
              (person) => person.id === p.personId && person.area === area
            )
          ),
        }))
  )
    .filter((group) => group.records.length)
    .map((group) => ({
      label: group.label,
      total: group.records.length,
      present: group.records.filter((p) => p.present).length,
    }))
    .sort((a, b) => b.present - a.present)
  const engagementGroups =
    group === 'academy'
      ? s.academies.map((a) => ({
          label: a.name,
          value:
            reportScope(data, { ...filter, academyId: a.id }).metrics
              .participation,
        }))
      : [...new Set(data.learning.people.map((p) => p.area))].map((area) => {
          const people = data.learning.people.filter((p) => p.area === area)
          const eligible = new Set(
            s.academies
              .flatMap((a) => a.eligiblePersonIds)
              .filter((id) => people.some((p) => p.id === id))
          )
          const active = new Set(
            s.records
              .filter(
                (r) =>
                  eligible.has(r.personId) &&
                  r.sessions.some(
                    (x) => x.at >= filter.start && x.at <= filter.end
                  )
              )
              .map((r) => r.personId)
          )
          return { label: area, value: ratio(active.size, eligible.size) }
        })
  const engagement=engagementGroups.filter((item):item is {label:string;value:number}=>item.value!==null)
  const more = (id: ReportId, sort?: string) => (
    <Button variant="secondary" size="sm" onClick={() => onReport(id, sort)}>
      Ver mais
    </Button>
  )
  if (
    !s.metrics.hours &&
    !s.cohort.length &&
    !s.costs.length &&
    !s.presences.length &&
    !s.published.length
  )
    return (
      <EmptyState
        icon={<Info size={30} />}
        title="Sem atividade neste período"
        subtitle="Selecione outro período ou academia para consultar os resultados."
      />
    )
  return (
    <div className={styles.overview}>
      <div className={styles.ringGrid}>
        {[
          {
            label: 'Taxa de Conteúdos em Progresso',
            value: s.progressRate,
            n: s.inProgress,
            d: s.cohort.length,
            color: '#54c9f0',
            help: 'Matrículas do período com atividade e ainda não concluídas / matrículas do período.',
          },
          {
            label: 'Taxa Geral de Conclusão',
            value: s.metrics.completion,
            n: s.metrics.completed,
            d: s.metrics.assigned,
            color: '#9982ff',
            help: 'Matrículas criadas no período e concluídas até a data final / matrículas criadas no período.',
          },
          {
            label: 'Taxa de Conclusão de Obrigatórios',
            value: s.mandatoryRate,
            n: s.mandatoryCompleted,
            d: s.mandatoryTotal,
            color: '#ffbc3b',
            help: 'Matrículas obrigatórias concluídas / matrículas obrigatórias do período.',
          },
          {
            label: 'Taxa Geral de Reprovação',
            value: s.failureRate,
            n: s.failed,
            d: s.assessments.length,
            color: '#ff666f',
            help: 'Avaliações com nota abaixo de 70 / avaliações realizadas no período.',
          },
        ].map((k) => (
          <section className={styles.ringCard} key={k.label}>
            <div
              className={styles.ring}
              style={
                {
                  '--ring-color': k.color,
                  '--ring-value': (k.value ?? 0) + '%',
                } as CSSProperties
              }
            >
              <span>{pct(k.value)}</span>
            </div>
            <div>
              <h3>
                {k.label}{' '}
                <span title={k.help}>
                  <Info size={12} />
                </span>
              </h3>
              <small>
                {fmt(k.n)} / {fmt(k.d)}
              </small>
            </div>
          </section>
        ))}
      </div>
      <div className={styles.chartGrid}>
        <Card
          title="Conteúdos Publicados"
          value={fmt(s.published.length)}
          note="Publicados no período"
        >
          <BarChart
            height={235}
            legend="top"
            xLabels={labels}
            series={[
              {
                name: 'Obrigatórios',
                color: '#ff716b',
                data: months.map(
                  (m) => m.scope.published.filter((c) => c.mandatory).length
                ),
              },
              {
                name: 'Opcionais',
                color: '#54adfa',
                data: months.map(
                  (m) => m.scope.published.filter((c) => !c.mandatory).length
                ),
              },
            ]}
          />
        </Card>
        <Card
          title="Engajamento por:"
          extra={
            <select
              aria-label="Agrupar engajamento por"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
            >
              <option value="area">Área</option>
              <option value="academy">Academia</option>
            </select>
          }
        >
          <div className={styles.engagement}>
            {!engagement.length&&<p className={styles.muted}>Sem base de público elegível neste recorte.</p>}
            <HorizontalBarChart
              data={engagement.sort((a, b) => b.value - a.value).slice(0, 5)}
              formatValue={pct}
            />
          </div>
          {more('engajamento')}
        </Card>
        <Card
          title="Custo de Conteúdos"
          value={money(s.cost)}
          note="Investimento registrado no período"
          help="Lançamentos de custo únicos por conteúdo. Não calculado a partir de acessos."
        >
          <LineChart
            height={235}
            legend="top"
            xLabels={labels}
            series={[
              {
                name: 'Acumulado',
                color: '#9982ff',
                data: months.map((_, i) =>
                  months.slice(0, i + 1).reduce((n, m) => n + m.scope.cost, 0)
                ),
              },
              {
                name: 'Variável',
                color: '#ff914d',
                data: months.map((m) => m.scope.cost),
              },
            ]}
          />
        </Card>
        <div className={styles.stack}>
          <Card
            title="Carga Horária dos Conteúdos"
            value={fmt(s.availableHours) + ' h'}
            note="Catálogo disponível no recorte"
            help="Duração dos conteúdos únicos do catálogo; não representa tempo realizado."
          >
            <dl className={styles.miniList}>
              <div>
                <dt>Obrigatórios</dt>
                <dd>
                  {fmt(
                    s.catalog
                      .filter((c) => c.mandatory)
                      .reduce((n, c) => n + c.minutes, 0) / 60
                  )}{' '}
                  h
                </dd>
              </div>
              <div>
                <dt>Opcionais</dt>
                <dd>
                  {fmt(
                    s.catalog
                      .filter((c) => !c.mandatory)
                      .reduce((n, c) => n + c.minutes, 0) / 60
                  )}{' '}
                  h
                </dd>
              </div>
            </dl>
          </Card>
          <Card title="Inscrições em Trilhas" value={fmt(trailCounts.total)}>
            <div className={styles.trailProgress}>
              {[
                trailCounts.completed,
                trailCounts.progress,
                trailCounts.pending,
              ].map((n, i) => (
                <span
                  key={i}
                  style={{
                    width: (ratio(n, trailCounts.total) ?? 0) + '%',
                    background: ['#24cbb1', '#54adfa', '#edf1f3'][i],
                  }}
                />
              ))}
            </div>
            <dl className={styles.miniList}>
              {[
                ['Concluídas', trailCounts.completed],
                ['Em progresso', trailCounts.progress],
                ['Não iniciadas', trailCounts.pending],
              ].map(([label, n]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {pct(ratio(Number(n), trailCounts.total))} ({n})
                  </dd>
                </div>
              ))}
            </dl>
            {more('trilhas')}
          </Card>
        </div>
        <Card
          title="Carga Horária Realizada"
          value={fmt(s.metrics.hours) + ' h'}
          note="Tempo efetivamente registrado nas sessões"
          className={styles.span2}
          help="Sessões no período, deduplicadas entre academias."
        >
          <LineChart
            height={350}
            legend="top"
            xLabels={labels}
            series={[
              {
                name: 'Horas realizadas',
                color: '#9982ff',
                fill: true,
                data: months.map((m) => m.scope.metrics.hours),
              },
            ]}
          />
        </Card>
        <Card
          title="Avaliação de Reação"
          value={s.reaction === null ? 'Sem base' : fmt(s.reaction) + ' / 5'}
          note={s.assessments.length + ' respostas no período'}
          className={styles.span2}
        >
          <BarChart
            height={435}
            xLabels={labels}
            series={[
              {
                name: 'Reação (1–5)',
                color: '#9982ff',
                data: months.map((m) => m.scope.reaction ?? 0),
              },
            ]}
          />
          {more('conteudos', 'reaction')}
        </Card>
        <div className={styles.stack}>
          <Card
            title="Engajamento Presencial por:"
            extra={
              <select
                aria-label="Agrupar presença por"
                value={presenceGroup}
                onChange={(e) => setPresenceGroup(e.target.value)}
              >
                <option value="area">Área</option>
                <option value="academy">Academia</option>
              </select>
            }
          >
            <div className={styles.gauge}>
              <SemicircleGauge
                value={ratio(present.length, s.presences.length) ?? 0}
                size={235}
                thresholds={[{ from: 0, to: 101, color: '#ff716b' }]}
                centerValue={
                  s.presences.length
                    ? pct(ratio(present.length, s.presences.length))
                    : 'Sem base'
                }
                centerLabel="Presença confirmada"
              />
            </div>
            <dl className={styles.miniList}>
              {presenceGroups.slice(0, 3).map((group) => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd
                    title={group.present + ' / ' + group.total + ' inscrições'}
                  >
                    {pct(ratio(group.present, group.total))}
                  </dd>
                </div>
              ))}
            </dl>
            {more('presenciais')}
          </Card>
          <Card
            title="Total de Presenças"
            value={fmt(present.length)}
            note={s.presences.length + ' inscrições em atividades presenciais'}
          >
            <LineChart
              height={170}
              xLabels={labels}
              series={[
                {
                  name: 'Presenças',
                  color: '#25c9b0',
                  data: months.map(
                    (m) => m.scope.presences.filter((p) => p.present).length
                  ),
                },
              ]}
            />
          </Card>
        </div>
      </div>
      <h2 className={styles.rankingsTitle}>Rankings</h2>
      <div className={styles.chartGrid}>
        {[
          ['Ranking de Avaliação de Reação', 'reaction'],
          ['Ranking de Efetividade', 'score'],
          ['Ranking de Acesso', 'accesses'],
        ].map(([title, key]) => (
          <Card title={title} key={key}>
            <div className={styles.rankingHeader}>
              <span>Conteúdo ↓</span>
              <span>{key === 'accesses' ? 'Acessos' : 'Pontuação'}</span>
            </div>
            <ol className={styles.ranking}>
              {[...contentRows]
                .filter((r) => r[key] != null)
                .sort((a, b) => Number(b[key]) - Number(a[key]))
                .slice(0, 3)
                .map((r) => (
                  <li key={r.id}>
                    <span title={r.name}>{r.name}</span>
                    <strong>{fmt(Number(r[key]))}</strong>
                  </li>
                ))}
            </ol>
            {more('conteudos', key)}
          </Card>
        ))}
      </div>
    </div>
  )
}
