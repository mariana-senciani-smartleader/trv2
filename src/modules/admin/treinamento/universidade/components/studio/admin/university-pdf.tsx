import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer'
import { download } from './admin-download'
import {
  fmt,
  money,
  pct,
  reportScope,
  reportingMonths,
  reportTable,
  fieldText,
} from '../../../lib/studio/university-reporting'
import type { UniversityReportData } from '../../../lib/studio/university-reporting'
import type { LearningFilter } from '../../../lib/studio/learning-analytics'
const css = StyleSheet.create({
  page: { padding: 30, fontSize: 9, color: '#344054' },
  title: { fontSize: 19, marginBottom: 10 },
  sub: { fontSize: 10, marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: {
    width: '47%',
    padding: 12,
    backgroundColor: '#f5f7fa',
    borderRadius: 6,
    marginBottom: 8,
  },
  value: { fontSize: 18, marginTop: 5 },
  heading: { fontSize: 13, marginTop: 18, marginBottom: 10 },
  row: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#e4e7ec',
  },
  cell: { flex: 1, paddingRight: 6 },
  footer: {
    position: 'absolute',
    bottom: 15,
    left: 30,
    fontSize: 8,
    color: '#667085',
  },
})
export async function buildUniversityPdf(
  data: UniversityReportData,
  filter: LearningFilter,
  university: string,
  scope: string
) {
  const s = reportScope(data, filter),
    months = reportingMonths(data, filter),
    academies = reportTable(data, filter, 'academias')
  const indicators = [
    [
      'Conteúdos em progresso',
      pct(s.progressRate),
      s.inProgress + ' / ' + s.cohort.length,
    ],
    [
      'Conclusão geral',
      pct(s.metrics.completion),
      s.metrics.completed + ' / ' + s.metrics.assigned,
    ],
    [
      'Conclusão de obrigatórios',
      pct(s.mandatoryRate),
      s.mandatoryCompleted + ' / ' + s.mandatoryTotal,
    ],
    ['Reprovação', pct(s.failureRate), s.failed + ' / ' + s.assessments.length],
    ['Horas realizadas', fmt(s.metrics.hours) + ' h', 'Sessões registradas'],
    ['Horas disponíveis', fmt(s.availableHours) + ' h', 'Catálogo único'],
    ['Custos', money(s.cost), 'Lançamentos no período'],
    [
      'Avaliação de reação',
      s.reaction === null ? 'Sem base' : fmt(s.reaction) + ' / 5',
      s.assessments.length + ' respostas',
    ],
    [
      'Presenças',
      fmt(s.presences.filter((p) => p.present).length),
      s.presences.length + ' inscrições',
    ],
    ['Conteúdos publicados', fmt(s.published.length), 'Publicações no período'],
  ]
  const blob = await pdf(
    <Document title={'Resumo Geral da Universidade - ' + university}>
      <Page size="A4" style={css.page}>
        <Text style={css.title}>{university}</Text>
        <Text style={css.sub}>
          Resumo Geral da Universidade • {scope}
          {'\n'}
          {filter.start} a {filter.end} • Dados demonstrativos
        </Text>
        <View style={css.grid}>
          {indicators.map(([label, value, note]) => (
            <View key={label} style={css.card}>
              <Text>{label}</Text>
              <Text style={css.value}>{value}</Text>
              <Text>{note}</Text>
            </View>
          ))}
        </View>
        <Text style={css.heading}>Evolução mensal</Text>
        {months.map((m) => (
          <View key={m.label} style={css.row}>
            <Text style={css.cell}>{m.label}</Text>
            <Text style={css.cell}>
              {fmt(m.scope.metrics.hours)} h realizadas
            </Text>
            <Text style={css.cell}>{money(m.scope.cost)}</Text>
            <Text style={css.cell}>
              {m.scope.presences.filter((p) => p.present).length} presenças
            </Text>
          </View>
        ))}
        <Text style={css.heading}>Bases de cálculo</Text>
        <Text>
          Conclusão por matrículas criadas no período; reprovação por avaliações
          realizadas. Pessoas, matrículas e sessões compartilhadas entre
          academias são deduplicadas. Horas disponíveis e realizadas têm bases
          distintas.
        </Text>
        <Text
          style={css.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            pageNumber + ' / ' + totalPages
          }
        />
      </Page>
      <Page size="A4" orientation="landscape" style={css.page}>
        <Text style={css.title}>Resumo das Academias</Text>
        <Text style={css.sub}>
          {scope} • {filter.start} a {filter.end} • Dados demonstrativos
        </Text>
        <View style={css.row}>
          {academies.fields.map((f) => (
            <Text key={f.key} style={css.cell}>
              {f.label}
            </Text>
          ))}
        </View>
        {academies.rows.map((r) => (
          <View key={r.id} style={css.row} wrap={false}>
            {academies.fields.map((f) => (
              <Text key={f.key} style={css.cell}>
                {fieldText(r[f.key], f)}
              </Text>
            ))}
          </View>
        ))}
        <Text
          style={css.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            pageNumber + ' / ' + totalPages
          }
        />
      </Page>
      {(['trilhas', 'conteudos', 'engajamento'] as const).map((id) => {
        const table = reportTable(data, filter, id)
        return (
          <Page key={id} size="A4" orientation="landscape" style={css.page}>
            <Text style={css.title}>
              {id === 'trilhas'
                ? 'Inscrições em Trilhas'
                : id === 'conteudos'
                ? 'Conteúdos: reação, efetividade e acesso'
                : 'Engajamento dos Colaboradores'}
            </Text>
            <Text style={css.sub}>
              {scope} • {filter.start} a {filter.end} • Dados demonstrativos
            </Text>
            <View style={css.row} fixed>
              {table.fields.map((f) => (
                <Text key={f.key} style={css.cell}>
                  {f.label}
                </Text>
              ))}
            </View>
            {table.rows.map((r) => (
              <View key={r.id} style={css.row} wrap={false}>
                {table.fields.map((f) => (
                  <Text key={f.key} style={css.cell}>
                    {fieldText(r[f.key], f)}
                  </Text>
                ))}
              </View>
            ))}
            <Text
              style={css.footer}
              fixed
              render={({ pageNumber, totalPages }) =>
                pageNumber + ' / ' + totalPages
              }
            />
          </Page>
        )
      })}
    </Document>
  ).toBlob()
  return blob
}
export async function exportUniversityPdf(
  data: UniversityReportData,
  filter: LearningFilter,
  university: string,
  scope: string
) {
  const filename = 'universidade-' + filter.start + '-' + filter.end + '.pdf'
  const url = download(
    await buildUniversityPdf(data, filter, university, scope),
    filename,
    0
  )
  return { url, filename }
}
