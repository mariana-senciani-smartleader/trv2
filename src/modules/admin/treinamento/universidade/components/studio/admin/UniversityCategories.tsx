import { useState } from 'react'
import { Button, Input, Modal } from '@smartleader/ui'
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { defaultUniversityCategories } from '../../../lib/studio/university-categories'
import type { UniversityCategory } from '../../../lib/studio/university-categories'
import {
  ensureUniversityExists,
  loadUniversity,
  saveAcademy,
} from '../../../lib/studio/studio-persistence'
import { getContents } from '../../../lib/studio/catalog-persistence'
import styles from './UniversityAdmin.module.css'
import type { ChangeQuery } from './AdminTable'

export function UniversityCategories({
  params,
  change,
}: {
  params: Pick<URLSearchParams, 'get'>
  change: ChangeQuery
}) {
  const [rows, setRows] = useState(
    () =>
      loadUniversity()?.config.landing?.adminCategories ??
      defaultUniversityCategories()
  )
  const query = params.get('q') ?? '',
    setQuery = (value: string) => change({ q: value || null }, true)
  const [form, setForm] = useState<UniversityCategory | null>(null),
    [message, setMessage] = useState(''),
    [dirty, setDirty] = useState(false),
    [drag, setDrag] = useState<string | null>(null)
  function update(next: UniversityCategory[]) {
    setRows(next)
    setDirty(true)
    setMessage('')
  }
  function move(id: string, to: number) {
    const next = [...rows],
      index = next.findIndex((r) => r.id === id)
    const [row] = next.splice(index, 1)
    next.splice(Math.max(0, Math.min(to, next.length)), 0, row)
    update(next)
  }
  function save() {
    try {
      const u = ensureUniversityExists()
      saveAcademy({
        ...u,
        updatedAt: new Date().toISOString(),
        config: {
          ...u.config,
          landing: { ...u.config.landing, adminCategories: rows },
        },
      })
      setDirty(false)
      setMessage(
        'Categorias salvas no rascunho. Confira a prévia e publique no editor quando estiver pronto.'
      )
    } catch {
      setMessage('Não foi possível salvar o rascunho. Tente novamente.')
    }
  }
  return (
    <>
      <div className={styles.tableToolbar}>
        <div className={styles.search}>
          <Input
            aria-label="Pesquisar categorias"
            placeholder="Pesquisar por nome"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className={styles.toolbarRight}>
          <Button
            variant="secondary"
            size="sm"
            disabled={!dirty}
            onClick={save}
          >
            Salvar no rascunho
          </Button>
          <Button
            size="sm"
            onClick={() =>
              setForm({
                id: 'editorial-' + crypto.randomUUID(),
                name: '',
                description: '',
                automatic: false,
                visible: true,
                contentIds: [],
              })
            }
          >
            <Plus size={18} />
            Nova categoria
          </Button>
        </div>
      </div>
      {message && (
        <p className={styles.success} role="status">
          {message}
        </p>
      )}
      <section className={styles.categoryPanel}>
        <h3>Ordem de exibição e visibilidade</h3>
        <p>
          Arraste os blocos para definir a ordem em que as categorias aparecem
          na tela do colaborador. Ative ou desative a visibilidade de cada uma.
        </p>
        <p className={styles.muted}>
          Agrupamentos automáticos acompanham a atividade do aluno e não podem
          ser excluídos. Use as setas para ordenar pelo teclado.
        </p>
        <div className={styles.categoryRows}>
          {rows
            .filter((r) =>
              r.name
                .toLocaleLowerCase('pt-BR')
                .includes(query.toLocaleLowerCase('pt-BR'))
            )
            .map((r) => (
              <div
                key={r.id}
                className={styles.categoryRow}
                draggable
                onDragStart={() => setDrag(r.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (drag)
                    move(
                      drag,
                      rows.findIndex((x) => x.id === r.id)
                    )
                  setDrag(null)
                }}
              >
                <GripVertical size={18} />
                <div className={styles.categoryText}>
                  <strong>{r.name}</strong>
                  <span>{r.description}</span>
                </div>
                <div className={styles.rowActions}>
                  <button
                    disabled={rows[0].id === r.id}
                    aria-label={'Mover ' + r.name + ' para cima'}
                    onClick={() => move(r.id, rows.indexOf(r) - 1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    disabled={rows.at(-1)?.id === r.id}
                    aria-label={'Mover ' + r.name + ' para baixo'}
                    onClick={() => move(r.id, rows.indexOf(r) + 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  {!r.automatic && (
                    <>
                      <button
                        aria-label={'Editar ' + r.name}
                        onClick={() => setForm({ ...r })}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label={'Excluir ' + r.name}
                        onClick={() =>
                          update(rows.filter((x) => x.id !== r.id))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
                <label className={styles.switch}>
                  <input
                    type="checkbox"
                    checked={r.visible}
                    aria-label={'Visibilidade de ' + r.name}
                    onChange={() =>
                      update(
                        rows.map((x) =>
                          x.id === r.id ? { ...x, visible: !x.visible } : x
                        )
                      )
                    }
                  />
                  <span />
                  {r.visible ? 'Visível' : 'Oculta'}
                </label>
              </div>
            ))}
        </div>
        {!rows.some((r) =>
          r.name.toLowerCase().includes(query.toLowerCase())
        ) && <p>Nenhuma categoria encontrada.</p>}
      </section>
      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title={
          rows.some((r) => r.id === form?.id)
            ? 'Editar categoria'
            : 'Nova categoria'
        }
        size="md"
        /* O corpo é que rola · a barra não sai pra fora do cartão. */
        maxHeight="viewport"
        actions={
          <>
            <Button variant="secondary" onClick={() => setForm(null)}>
              Cancelar
            </Button>
            <Button
              disabled={!form?.name.trim()}
              onClick={() => {
                if (form) {
                  update(
                    rows.some((r) => r.id === form.id)
                      ? rows.map((r) => (r.id === form.id ? form : r))
                      : [...rows, form]
                  )
                  setForm(null)
                }
              }}
            >
              Aplicar
            </Button>
          </>
        }
      >
        {form && (
          <div className={styles.form}>
            <Input
              id="category-name"
              aria-label="Nome da categoria"
              label="Nome"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              id="category-description"
              aria-label="Descrição da categoria"
              label="Descrição"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
            <fieldset className={styles.selectionList}>
              <legend>Conteúdos da categoria</legend>
              {getContents().map((c) => (
                <label key={c.id}>
                  <input
                    type="checkbox"
                    checked={form.contentIds.includes(c.id)}
                    onChange={() =>
                      setForm({
                        ...form,
                        contentIds: form.contentIds.includes(c.id)
                          ? form.contentIds.filter((id) => id !== c.id)
                          : [...form.contentIds, c.id],
                      })
                    }
                  />
                  {c.title}
                </label>
              ))}
            </fieldset>
          </div>
        )}
      </Modal>
    </>
  )
}
