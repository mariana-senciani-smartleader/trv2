import { ArrowLeft, BookOpen, Users, Star, ClipboardCheck } from 'lucide-react'
import { EmptyState } from '@smartleader/ui'
import { teachingView } from '../../../lib/studio/university-teaching'
import type { TeachingMode } from '../../../lib/studio/university-teaching'
import { fmt, pct } from '../../../lib/studio/university-reporting'
import type {
  UniversityReportData,
  ReportField,
} from '../../../lib/studio/university-reporting'
import type { LearningFilter } from '../../../lib/studio/learning-analytics'
import { AdminTable } from './AdminTable'
import type { ChangeQuery } from './AdminTable'
import styles from './UniversityTeaching.module.css'

export function UniversityTeaching({
  mode,
  data,
  filter,
  params,
  change,
}: {
  mode: TeachingMode
  data: UniversityReportData
  filter: LearningFilter
  params: Pick<URLSearchParams, 'get'>
  change: ChangeQuery
}) {
  const view = teachingView(data, filter, mode)
  const detail = params.get('detail')
  const selected = view.rows.find((r) => r.id === detail)
  const facilitator = mode === 'facilitador',
    efficacy = mode === 'eficacia'
  const navigate = (id: string | null) =>
    change({
      detail: id,
      q: null,
      status: null,
      sort: null,
      dir: null,
      hidden: null,
      page: null,
    })
  const rating: ReportField = {
    key: 'reaction',
    label: 'Satisfação (1 a 5)',
    numeric: true,
  }
  const score: ReportField = {
    key: 'score',
    label: 'Nota média (0 a 100)',
    numeric: true,
  }
  const fields: ReportField[] = facilitator
    ? detail
      ? [
          { key: 'name', label: 'Conteúdo conduzido' },
          { key: 'learners', label: 'Pessoas inscritas', numeric: true },
          { key: 'sessions', label: 'Encontros realizados', numeric: true },
          { key: 'present', label: 'Presenças', numeric: true },
          rating,
        ]
      : [
          { key: 'name', label: 'Facilitador' },
          { key: 'area', label: 'Área' },
          { key: 'contents', label: 'Conteúdos', numeric: true },
          { key: 'learners', label: 'Pessoas inscritas', numeric: true },
          { key: 'sessions', label: 'Encontros', numeric: true },
          rating,
        ]
    : detail
    ? [
        { key: 'name', label: 'Colaborador' },
        { key: 'area', label: 'Área' },
        { key: 'date', label: 'Respondida em' },
        efficacy ? { ...score, label: 'Nota (0 a 100)' } : rating,
        ...(efficacy ? [{ key: 'status', label: 'Resultado' }] : []),
      ]
    : [
        { key: 'name', label: 'Conteúdo avaliado' },
        { key: 'responses', label: 'Respostas', numeric: true },
        efficacy ? score : rating,
        ...(efficacy
          ? [
              {
                key: 'approved',
                label: 'Aprovação ≥ 70',
                numeric: true,
                unit: 'percent' as const,
              },
            ]
          : []),
        { key: 'status', label: 'Situação' },
      ]
  const title = selected
    ? String(selected.name)
    : facilitator
    ? 'Equipe de facilitadores'
    : efficacy
    ? 'Aprendizagem por conteúdo'
    : 'Satisfação por conteúdo'
  const scope =
    data.learning.academies.find((a) => a.id === filter.academyId)?.name ??
    'Todas as academias'
  return (
    <section className={styles.section}>
      <p className={styles.description}>
        {facilitator
          ? 'Acompanhe os responsáveis pelas jornadas, os conteúdos conduzidos e as atividades presenciais. Vínculos demonstrativos, sem alteração de permissões.'
          : efficacy
          ? 'Acompanhe os resultados de aprendizagem. Neste protótipo, a eficácia usa a nota da avaliação final (mínimo de 70), não a aplicação no trabalho.'
          : 'Entenda como os colaboradores avaliam os conteúdos concluídos. Satisfação de 1 a 5, calculada pelas respostas do período.'}
      </p>
      <div className={styles.metrics}>
        {[
          {
            icon: facilitator ? Users : ClipboardCheck,
            label: facilitator
              ? 'Facilitadores no recorte'
              : 'Avaliações respondidas',
            value: fmt(facilitator ? view.rows.length : view.responseCount),
          },
          {
            icon: BookOpen,
            label: facilitator
              ? 'Conteúdos acompanhados'
              : 'Conteúdos com respostas',
            value: fmt(
              facilitator
                ? view.rows.reduce((n, r) => n + Number(r.contents), 0)
                : view.rows.filter((r) => Number(r.responses) > 0).length
            ),
          },
          {
            icon: Star,
            label: efficacy ? 'Aprovação nas avaliações' : 'Satisfação média',
            value: efficacy
              ? pct(view.approved)
              : view.reaction === null
              ? 'Sem base'
              : fmt(view.reaction) + ' / 5',
          },
        ].map(({ icon: Icon, label, value }) => (
          <div className={styles.metric} key={label}>
            <Icon size={20} />
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {detail && (
        <button className={styles.back} onClick={() => navigate(null)}>
          <ArrowLeft size={16} />
          {facilitator
            ? 'Todos os facilitadores'
            : 'Todos os conteúdos avaliados'}
        </button>
      )}
      {detail && !selected ? (
        <EmptyState
          icon={<BookOpen size={24} />}
          title="Sem dados neste recorte"
          subtitle="Ajuste os filtros ou volte à lista para consultar outros registros."
        />
      ) : (
        <>
          {detail && <h3 className={styles.detailTitle}>{title}</h3>}
          <AdminTable
            key={mode + (detail ?? '')}
            title={title}
            rows={detail ? view.details(detail) : view.rows}
            fields={fields}
            params={params}
            change={change}
            filter={filter}
            scope={scope}
            nameAction={!detail ? (row) => navigate(row.id) : undefined}
            rowActions={
              !detail
                ? (row) => (
                    <button
                      className={styles.link}
                      onClick={() => navigate(row.id)}
                    >
                      {facilitator ? 'Ver atividades' : 'Ver respostas'}
                    </button>
                  )
                : undefined
            }
          />
        </>
      )}
      <p className={styles.note}>
        Dados demonstrativos · {scope} · {filter.start} a {filter.end}.{' '}
        {view.responseCount} respostas na base. Os filtros de busca afetam
        apenas a tabela.
      </p>
    </section>
  )
}
