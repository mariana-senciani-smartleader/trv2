import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Button,
  EmptyState,
  Input,
  Pagination,
  Table,
  Tag,
} from '@smartleader/ui'
import { Columns3, Download, ListFilter, Search } from 'lucide-react'
import { fieldText, reportCsv } from '../../../lib/studio/university-reporting'
import type {
  ReportField,
  ReportRow,
} from '../../../lib/studio/university-reporting'
import type { LearningFilter } from '../../../lib/studio/learning-analytics'
import styles from './UniversityAdmin.module.css'
import { download } from './admin-download'

export type ChangeQuery = (
  patch: Record<string, string | null>,
  replace?: boolean
) => void
const statusLabel: Record<string, string> = {
  draft: 'Rascunho',
  published: 'Publicada',
  approval: 'Em aprovação',
  approved: 'Aprovada',
  archived: 'Arquivada',
}
export function AdminTable({
  title,
  rows,
  fields,
  params,
  change,
  actions,
  nameAction,
  rowActions,
  filter,
  scope = 'Todas as academias',
  selectable = false,
}: {
  title: string
  rows: ReportRow[]
  fields: ReportField[]
  params: Pick<URLSearchParams, 'get'>
  change: ChangeQuery
  actions?: ReactNode
  nameAction?: (r: ReportRow) => void
  rowActions?: (r: ReportRow) => ReactNode
  filter: LearningFilter
  scope?: string
  selectable?: boolean
}) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const hidden = (params.get('hidden') ?? '').split(',')
  const visible = fields.filter((f) => !hidden.includes(f.key))
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const query = params.get('q') ?? '',
    status = params.get('status') ?? ''
  const sort = fields.find((f) => f.key === params.get('sort'))?.key ?? 'name'
  const asc = params.get('dir') !== 'desc'
  const filtered = rows
    .filter(
      (r) =>
        normalize(Object.values(r).join(' ')).includes(normalize(query)) &&
        (!status || String(r.status ?? r.kind ?? r.area) === status)
    )
    .sort((a, b) => {
      const x = a[sort],
        y = b[sort]
      if (x == null) return y == null ? 0 : 1
      if (y == null) return -1
      return (
        (typeof x === 'number' && typeof y === 'number'
          ? x - y
          : String(x).localeCompare(String(y), 'pt-BR')) * (asc ? 1 : -1)
      )
    })
  const size = 10,
    pages = Math.max(1, Math.ceil(filtered.length / size))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const view = filtered.slice((page - 1) * size, page * size)
  const statuses = [
    ...new Set(
      rows
        .map((r) => r.status ?? r.kind ?? r.area)
        .filter((s): s is string => typeof s === 'string')
    ),
  ]
  function toggle(id: string) {
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    )
  }
  return (
    <>
      <div className={styles.tableToolbar}>
        <div className={styles.search}>
          <Input
            aria-label={'Pesquisar em ' + title}
            placeholder="Pesquisar por nome"
            value={query}
            onChange={(e) =>
              change({ q: e.target.value || null, page: null }, true)
            }
            iconLeading={<Search size={19} />}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
        >
          <ListFilter size={17} />
          Filtros{status ? ' •' : ''}
        </Button>
        <div className={styles.toolbarRight}>
          {actions}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setColumnsOpen((v) => !v)}
            aria-expanded={columnsOpen}
          >
            <Columns3 size={16} />
            Colunas
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!filtered.length}
            onClick={() =>
              download(
                new Blob([reportCsv(title, visible, filtered, filter, scope)], {
                  type: 'text/csv;charset=utf-8;',
                }),
                title + '.csv'
              )
            }
          >
            <Download size={16} />
            CSV
          </Button>
        </div>
      </div>
      {filtersOpen && (
        <div className={styles.filterTray}>
          <label>
            Filtrar por{' '}
            {rows.some((r) => r.status)
              ? 'status'
              : rows.some((r) => r.kind)
              ? 'tipo'
              : 'área'}
            <select
              value={status}
              onChange={(e) =>
                change({ status: e.target.value || null, page: null })
              }
            >
              <option value="">Todos</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel[s] ?? s}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => change({ q: null, status: null, page: null })}
          >
            Limpar filtros
          </Button>
        </div>
      )}
      {columnsOpen && (
        <fieldset className={styles.columnTray}>
          <legend>Colunas visíveis</legend>
          {fields.map((f) => (
            <label key={f.key}>
              <input
                type="checkbox"
                checked={!hidden.includes(f.key)}
                disabled={visible.length === 1 && !hidden.includes(f.key)}
                onChange={() =>
                  change({
                    hidden: hidden.includes(f.key)
                      ? hidden.filter((k) => k !== f.key).join(',') || null
                      : [...hidden, f.key].filter(Boolean).join(','),
                  })
                }
              />
              {f.label}
            </label>
          ))}
        </fieldset>
      )}
      {selectable && selected.length > 0 && (
        <p role="status" className={styles.muted}>
          {selected.length} turma(s) selecionada(s){' '}
          <button onClick={() => setSelected([])}>Limpar seleção</button>
        </p>
      )}
      <div className={styles.tableWrap}>
        <Table<ReportRow>
          rowKey="id"
          data={view}
          size="md"
          sortKey={sort}
          sortDirection={asc ? 'asc' : 'desc'}
          onSortChange={(s) =>
            change({ sort: s.key, dir: s.direction ?? 'asc' })
          }
          columns={[
            ...(selectable
              ? [
                  {
                    key: 'selection',
                    header: (
                      <input
                        aria-label="Selecionar página"
                        type="checkbox"
                        checked={
                          view.length > 0 &&
                          view.every((r) => selected.includes(r.id))
                        }
                        onChange={() =>
                          setSelected((s) =>
                            view.every((r) => s.includes(r.id))
                              ? s.filter((id) => !view.some((r) => r.id === id))
                              : [...new Set([...s, ...view.map((r) => r.id)])]
                          )
                        }
                      />
                    ),
                    width: 40,
                    render: (r: ReportRow) => (
                      <input
                        type="checkbox"
                        aria-label={'Selecionar ' + r.name}
                        checked={selected.includes(r.id)}
                        onChange={() => toggle(r.id)}
                      />
                    ),
                  },
                ]
              : []),
            ...visible.map((f) => ({
              key: f.key,
              header: f.label,
              sortable: true,
              align: f.numeric ? ('right' as const) : ('left' as const),
              render: (r: ReportRow) =>
                f.key === 'name' && nameAction ? (
                  <button
                    className={styles.nameLink}
                    onClick={() => nameAction(r)}
                  >
                    {r.name}
                  </button>
                ) : f.key === 'status' ? (
                  <Tag
                    size="sm"
                    color={
                      [
                        'published',
                        'Aprovada',
                        'Concluído',
                        'Concluída',
                        'Presente',
                      ].includes(String(r[f.key]))
                        ? 'success'
                        : 'gray'
                    }
                  >
                    {statusLabel[String(r[f.key])] ?? String(r[f.key])}
                  </Tag>
                ) : (
                  fieldText(r[f.key], f)
                ),
            })),
            ...(rowActions
              ? [{ key: 'actions', header: 'Ações', render: rowActions }]
              : []),
          ]}
          empty={
            <EmptyState
              icon={<Search size={30} />}
              title="Nenhum resultado encontrado"
              subtitle="Ajuste a busca ou os filtros para encontrar registros."
            />
          }
          pagination={
            <Pagination
              page={page}
              totalPages={pages}
              onPageChange={(p) => change({ page: String(p) })}
              resultsLabel={filtered.length + ' resultados'}
            />
          }
        />
      </div>
    </>
  )
}
