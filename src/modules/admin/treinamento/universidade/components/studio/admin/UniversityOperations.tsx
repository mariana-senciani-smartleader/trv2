import { useState } from 'react'
import { Button, Input, Modal, MultiSelect } from '@smartleader/ui'
import { Pencil, Plus } from 'lucide-react'
import { getContents, getTrails } from '../../../lib/studio/catalog-persistence'
import {
  loadOperations,
  reviewApproval,
  saveOperations,
} from '../../../lib/studio/university-operations'
import type {
  DemoApproval,
  DemoClass,
} from '../../../lib/studio/university-operations'
import type { UniversityReportData } from '../../../lib/studio/university-reporting'
import type { LearningFilter } from '../../../lib/studio/learning-analytics'
import { AdminTable } from './AdminTable'
import type { ChangeQuery } from './AdminTable'
import styles from './UniversityAdmin.module.css'

export function UniversityOperations({
  kind,
  validations,
  data,
  today,
  params,
  change,
  filter,
}: {
  kind: 'class' | 'content'
  validations: boolean
  data: UniversityReportData
  today: string
  params: Pick<URLSearchParams, 'get'>
  change: ChangeQuery
  filter: LearningFilter
}) {
  const [state, setState] = useState(() => loadOperations(today))
  const [form, setForm] = useState<DemoClass | null>(null)
  const [review, setReview] = useState<DemoApproval | null>(null)
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const catalog = getContents(),
    trails = getTrails()
  function persist(next: typeof state, text: string) {
    try {
      saveOperations(next)
      setState(next)
      setMessage(text)
      setError('')
      return true
    } catch {
      setError(
        'Não foi possível salvar no navegador. Verifique o armazenamento disponível.'
      )
      return false
    }
  }
  function openNew() {
    setError('')
    setForm({
      id: crypto.randomUUID(),
      name: '',
      academyId: data.learning.academies[0]?.id ?? '',
      people: [],
      contents: [],
      trails: [],
      start: today,
      end: today,
      author: 'Administrador',
      created: today,
      updated: today,
      status: 'Planejada',
    })
  }
  function save() {
    if (!form) return
    if (
      !form.name.trim() ||
      !form.academyId ||
      !form.people.length ||
      (!form.contents.length && !form.trails.length) ||
      !form.start ||
      !form.end ||
      form.start > form.end
    ) {
      setError(
        'Informe nome, academia, participantes, conteúdo ou trilha e um período válido.'
      )
      return
    }
    if (
      persist(
        {
          ...state,
          classes: [
            ...state.classes.filter((c) => c.id !== form.id),
            { ...form, name: form.name.trim(), updated: today },
          ],
        },
        'Turma salva na demonstração.'
      )
    )
      setForm(null)
  }
  function decide(status: 'Aprovada' | 'Devolvida') {
    if (!review) return
    try {
      if (
        persist(
          reviewApproval(state, review.id, status, reason),
          status === 'Aprovada'
            ? 'Solicitação aprovada.'
            : 'Solicitação devolvida com justificativa.'
        )
      )
        setReview(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  const history = params.get('history') === '1'
  const rows = validations
    ? state.approvals
        .filter((a) => a.kind === kind && (history || a.status === 'Pendente'))
        .map((a) => ({
          id: a.id,
          name: a.name,
          version: a.version,
          status: a.status,
          duration: a.duration,
          author: a.author,
          submitted: a.submitted,
        }))
    : state.classes
        .filter((c) => !filter.academyId || c.academyId === filter.academyId)
        .map((c) => ({
          id: c.id,
          name: c.name,
          academy:
            data.learning.academies.find((a) => a.id === c.academyId)?.name ??
            'Academia indisponível',
          author: c.author,
          people: c.people.length,
          contents: c.contents.length,
          trails: c.trails.length,
          created: c.created,
          updated: c.updated,
          status: c.status,
        }))
  return (
    <>
      {message && (
        <p role="status" className={styles.success}>
          {message}
        </p>
      )}
      {error && !form && !review && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <AdminTable
        title={validations ? 'Validações' : 'Turmas'}
        rows={rows}
        params={params}
        change={change}
        filter={filter}
        selectable={!validations}
        fields={
          validations
            ? [
                { key: 'name', label: 'Título' },
                { key: 'version', label: 'Versão' },
                { key: 'status', label: 'Status da Aprovação' },
                {
                  key: 'duration',
                  label: kind === 'content' ? 'Duração' : 'Período',
                },
                { key: 'author', label: 'Autor' },
                { key: 'submitted', label: 'Submetido em' },
              ]
            : [
                { key: 'name', label: 'Nome' },
                { key: 'academy', label: 'Academia' },
                { key: 'author', label: 'Autor' },
                { key: 'people', label: 'Inscritos', numeric: true },
                { key: 'contents', label: 'Conteúdos', numeric: true },
                { key: 'trails', label: 'Trilhas', numeric: true },
                { key: 'created', label: 'Criado em' },
                { key: 'updated', label: 'Atualizado em' },
                { key: 'status', label: 'Status' },
              ]
        }
        actions={
          !validations ? (
            <Button size="sm" onClick={openNew}>
              <Plus size={16} />
              Criar Turma
            </Button>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                change({
                  history: history ? null : '1',
                  status: null,
                  page: null,
                })
              }
            >
              {history
                ? 'Mostrar apenas pendentes'
                : 'Ver histórico de revisões'}
            </Button>
          )
        }
        nameAction={(r) => {
          setError('')
          if (validations) {
            setReason('')
            setReview(state.approvals.find((a) => a.id === r.id)!)
          } else setForm(state.classes.find((c) => c.id === r.id)!)
        }}
        rowActions={(r) => (
          <Button
            size="sm"
            variant="tertiary"
            onClick={() => {
              setError('')
              if (validations) {
                setReason('')
                setReview(state.approvals.find((a) => a.id === r.id)!)
              } else setForm(state.classes.find((c) => c.id === r.id)!)
            }}
          >
            <Pencil size={14} />
            {validations ? 'Revisar' : 'Editar'}
          </Button>
        )}
      />
      <Modal
        open={!!form}
        title={
          state.classes.some((c) => c.id === form?.id)
            ? 'Editar turma'
            : 'Criar turma'
        }
        subtitle="Oferta de aprendizagem para um grupo de pessoas. Dados demonstrativos."
        onClose={() => setForm(null)}
        size="lg"
        /* Formulário longo · header e ações fixos, o corpo é que rola. */
        maxHeight="viewport"
        actions={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button onClick={save}>Salvar turma</Button>
          </>
        }
      >
        {form && (
          <div className={styles.form}>
            <Input
              id="class-name"
              aria-label="Nome da turma"
              label="Nome da turma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <label>
              Academia
              <select
                value={form.academyId}
                onChange={(e) =>
                  setForm({ ...form, academyId: e.target.value })
                }
              >
                {data.learning.academies.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.formGrid}>
              <label>
                Início
                <input
                  type="date"
                  value={form.start}
                  onChange={(e) => setForm({ ...form, start: e.target.value })}
                />
              </label>
              <label>
                Fim
                <input
                  type="date"
                  value={form.end}
                  min={form.start}
                  onChange={(e) => setForm({ ...form, end: e.target.value })}
                />
              </label>
            </div>
            <label>
              Status
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as DemoClass['status'],
                  })
                }
              >
                {['Planejada', 'Ativa', 'Encerrada'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {(['people', 'contents', 'trails'] as const).map((key) => (
              <MultiSelect
                key={key}
                id={'class-' + key}
                label={
                  key === 'people'
                    ? 'Participantes'
                    : key === 'contents'
                    ? 'Conteúdos'
                    : 'Trilhas'
                }
                placeholder="Pesquisar e selecionar…"
                value={form[key]}
                onChange={(values) => setForm({ ...form, [key]: values })}
                options={
                  key === 'people'
                    ? data.learning.people.map((p) => ({
                        value: p.id,
                        label: p.name + ' · ' + p.area + ' (' + p.id + ')',
                      }))
                    : key === 'contents'
                    ? catalog.map((c) => ({ value: c.id, label: c.title }))
                    : trails.map((t) => ({ value: t.id, label: t.title }))
                }
              />
            ))}
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
          </div>
        )}
      </Modal>
      <Modal
        open={!!review}
        title="Revisar solicitação"
        onClose={() => setReview(null)}
        size="md"
        actions={
          <>
            <Button variant="secondary" onClick={() => setReview(null)}>
              Fechar
            </Button>
            {review?.status === 'Pendente' && (
              <>
                <Button variant="secondary" onClick={() => decide('Devolvida')}>
                  Devolver
                </Button>
                <Button onClick={() => decide('Aprovada')}>Aprovar</Button>
              </>
            )}
          </>
        }
      >
        {review && (
          <div className={styles.form}>
            <h3>{review.name}</h3>
            <p>
              Versão {review.version} · {review.author} · {review.submitted}
            </p>
            <p>Status: {review.status}</p>
            <div className={styles.reviewSummary}>
              {kind === 'content' ? (
                <>
                  <strong>Resumo do conteúdo</strong>
                  <p>{catalog.find((c) => c.id === review.entityId)?.title}</p>
                  <p>Duração: {review.duration}</p>
                  <p>
                    Recurso:{' '}
                    {catalog.find((c) => c.id === review.entityId)?.contentKind}
                    . Confira clareza dos objetivos, adequação ao público e
                    duração antes de aprovar.
                  </p>
                </>
              ) : (
                <>
                  <strong>Plano da turma</strong>
                  <p>
                    {
                      state.classes.find((c) => c.id === review.entityId)
                        ?.people.length
                    }{' '}
                    participantes ·{' '}
                    {
                      state.classes.find((c) => c.id === review.entityId)
                        ?.contents.length
                    }{' '}
                    conteúdos
                  </p>
                  <p>{review.duration}</p>
                </>
              )}
            </div>
            <p className={styles.muted}>
              Esta aprovação atualiza somente a fila demonstrativa; não publica
              conteúdo real.
            </p>
            {review.status === 'Pendente' ? (
              <label>
                Justificativa (obrigatória para devolução)
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                />
              </label>
            ) : (
              review.reason && <p>Justificativa: {review.reason}</p>
            )}
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
          </div>
        )}
      </Modal>
    </>
  )
}
