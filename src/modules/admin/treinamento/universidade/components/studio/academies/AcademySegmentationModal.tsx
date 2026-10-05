import { useMemo, useState } from "react"
import { Modal, Button, Icon, Input, Select, SegmentedControl } from "@smartleader/ui"
import {
  SEGMENT_DIMENSIONS,
  getFilterDomains,
  getLeaderOption,
  MOCK_COLABORADORES,
  type SegmentDimension,
} from "@/lib/studio/segmentation"
import { DEFAULT_AUDIENCE, isEligible } from "@/lib/studio/academy-audience"
import { normalizeSearch } from "@/lib/studio/content-filters"
import type { AcademyAudience, AcademyDraft } from "@/lib/studio/studio-types"
import styles from "./AcademySegmentationModal.module.css"
import { useStudioDialogTheme } from "@/lib/studio/use-studio-dialog-theme"
import { archiveReusableAudience, audienceRulesEqual, getSavedAudiences, saveReusableAudience } from '@/lib/studio/saved-audiences'
import { useStudioDataVersion } from '@/lib/studio/studio-events'

type AudienceMode = "all" | "segmented"

export interface AcademySegmentationModalProps {
  open: boolean
  academy: AcademyDraft
  onClose: () => void
  /** Confirma o público · só no Aplicar. */
  onApply: (audience: AcademyAudience) => void
}

function PersonRow({
  name,
  selected,
  onToggle,
}: {
  name: string
  selected: boolean
  onToggle: () => void
}) {
  const meta = getLeaderOption(name)
  const [failed, setFailed] = useState(false)
  return (
    <button
      type="button"
      className={selected ? styles.optionRowActive : styles.optionRow}
      aria-pressed={selected}
      onClick={onToggle}
    >
      {meta && !failed ? (
        <img
          src={meta.avatarUrl}
          alt=""
          width={28}
          height={28}
          className={styles.avatar}
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className={styles.avatarFallback}
          style={{ background: meta?.color ?? "var(--sl-bg-tertiary)" }}
          aria-hidden
        >
          {meta?.initials ?? name.slice(0, 2).toUpperCase()}
        </span>
      )}
      <span className={styles.optionLabel}>{name}</span>
      {selected ? (
        <Icon name="check" size={16} className={styles.check} />
      ) : null}
    </button>
  )
}

/**
 * Modal Attio-like · categorias à esquerda, valores à direita, Results no footer.
 * Draft local até Aplicar (espelha o padrão do catálogo de conteúdos).
 */
function SegmentationSession({
  initial,
  academyName,
  onClose,
  onApply,
}: {
  initial: AcademyAudience
  academyName: string
  onClose: () => void
  onApply: (audience: AcademyAudience) => void
}) {
  const dialogRef = useStudioDialogTheme()
  const [draft, setDraft] = useState<AcademyAudience>({ ...initial, configured: true })
  const [peopleQuery, setPeopleQuery] = useState('')
  const [peopleView, setPeopleView] = useState<'eligible' | 'include'>('eligible')
  const [activeDim, setActiveDim] = useState<SegmentDimension>(
    SEGMENT_DIMENSIONS[0]?.id ?? "hierarquia",
  )
  const [query, setQuery] = useState("")
  const [selectedSavedId, setSelectedSavedId] = useState('')
  const [savedAction, setSavedAction] = useState<'create' | 'update' | 'remove' | null>(null)
  const [savedName, setSavedName] = useState('')
  const [savedError, setSavedError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const dataVersion = useStudioDataVersion()
  const savedLibrary = useMemo(() => {
    void dataVersion
    try { return { items: getSavedAudiences(), error: '' } }
    catch { return { items: [], error: 'Não foi possível ler os públicos salvos. Você pode continuar configurando esta academia; a biblioteca existente não será alterada.' } }
  }, [dataVersion])
  const selectedSaved = savedLibrary.items.find((entry) => entry.id === selectedSavedId)
  const savedChanged = selectedSaved && !audienceRulesEqual(selectedSaved.audience, draft)
  const domains = useMemo(() => getFilterDomains(), [])
  const total = MOCK_COLABORADORES.length
  const eligiblePeople = MOCK_COLABORADORES.filter((person) => isEligible(person, draft))
  const eligible = eligiblePeople.length
  const ruleOnlyAudience: AcademyAudience = { ...draft, includedPersonIds: [] }
  const ruleMatchedIds = new Set(
    MOCK_COLABORADORES.filter((person) => isEligible(person, ruleOnlyAudience)).map((person) => person.id),
  )
  const individualIds = new Set(draft.includedPersonIds ?? [])
  const individualOnlyCount = MOCK_COLABORADORES.filter(
    (person) => individualIds.has(person.id) && !ruleMatchedIds.has(person.id),
  ).length
  const ruleCount = draft.mode === 'all' ? total : ruleMatchedIds.size
  const people = (peopleView === 'eligible' ? eligiblePeople : MOCK_COLABORADORES).filter((person) =>
    normalizeSearch(`${person.name} ${person.cargo} ${person.area}`).includes(normalizeSearch(peopleQuery.trim())),
  )

  const appliedCount = SEGMENT_DIMENSIONS.filter(
    (d) => (draft.filters[d.id] ?? []).length > 0,
  ).length

  const activeMeta = SEGMENT_DIMENSIONS.find((d) => d.id === activeDim)
  const selected = draft.filters[activeDim] ?? []
  const options = domains[activeDim] ?? []
  const q = normalizeSearch(query.trim())
  const filtered = q
    ? options.filter((v) => normalizeSearch(v).includes(q))
    : options
  const isPeople = activeDim === "lider"

  function setMode(mode: AudienceMode) {
    setDraft((prev) => ({ ...prev, mode }))
    if (mode === 'all') setPeopleView('eligible')
  }

  function setDimension(dim: SegmentDimension, values: string[]) {
    setDraft((prev) => ({
      ...prev,
      filters: { ...prev.filters, [dim]: values },
    }))
  }

  function toggleValue(dim: SegmentDimension, value: string) {
    const current = draft.filters[dim] ?? []
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value]
    setDimension(dim, next)
  }

  function removeChip(dim: SegmentDimension, value: string) {
    const current = draft.filters[dim] ?? []
    setDimension(
      dim,
      current.filter((v) => v !== value),
    )
  }

  function loadSavedAudience(id: string) {
    const saved = savedLibrary.items.find((entry) => entry.id === id)
    setSelectedSavedId(saved?.id ?? '')
    setSavedAction(null)
    setSavedError('')
    setSavedNotice(saved ? `“${saved.name}” carregado na prévia. Clique em Aplicar abaixo para usar nesta academia.` : '')
    if (saved) {
      setDraft(structuredClone(saved.audience))
      setPeopleView('eligible')
      setPeopleQuery('')
      setQuery('')
    }
  }

  function beginSavedAction(action: 'create' | 'update' | 'remove') {
    setSavedAction(action)
    setSavedName(action === 'update' ? selectedSaved?.name ?? '' : '')
    setSavedError('')
    setSavedNotice('')
  }

  function confirmSavedAction() {
    try {
      if (savedAction === 'remove' && selectedSaved) {
        archiveReusableAudience(selectedSaved.id)
        setSelectedSavedId('')
        setSavedNotice('Público removido dos salvos. As regras desta prévia e das academias existentes foram mantidas.')
      } else if (savedAction === 'create' || savedAction === 'update') {
        const saved = saveReusableAudience(savedName, draft, savedAction === 'update' ? selectedSavedId : undefined)
        setSelectedSavedId(saved.id)
        setSavedNotice(`“${saved.name}” salvo para reutilizar. Isso não altera o público de nenhuma academia; use Aplicar público abaixo.`)
      }
      setSavedAction(null)
      setSavedError('')
    } catch (error) {
      setSavedError(error instanceof Error ? error.message : 'Não foi possível salvar. Tente novamente.')
    }
  }

  return (
    <Modal
      ref={dialogRef}
      open
      onClose={onClose}
      title="Público e regra de segmentação"
      eyebrow={academyName}
      subtitle="Defina quem terá acesso. Pessoas atuais e futuras que atenderem aos critérios entram automaticamente."
      size="xl"
      maxWidth={1120}
      divider
      headerType="horizontalLeftAligned"
      actionsType="horizontalRightCheckbox"
      maxHeight="viewport"
      backdrop="blur"
      baseZIndex={400}
      featuredIcon={<Icon name="users-02" size={24} />}
      footerCheckbox={
          <span className={styles.results} role="status">
            <Icon name="info-circle" size={16} />
            Resultados:{" "}
            <strong>
              {eligible.toLocaleString("pt-BR")}
            </strong>
            <span className={styles.resultsMuted}>
              {" "}
              de {total.toLocaleString("pt-BR")}
            </span>
          </span>
      }
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={() => onApply(draft)}>
            {draft.mode === 'segmented' ? 'Aplicar regra' : 'Aplicar público'}
          </Button>
        </>
      }
    >
      <div className={styles.root} data-theme="dark">
        <details className={styles.savedSection}>
          <summary>Públicos salvos <span>{savedLibrary.items.length}</span></summary>
          <div className={styles.savedBody}>
            <p className={styles.allDesc}>Reutilize uma configuração. As regras são copiadas, sem vínculo automático com outras academias.</p>
            {savedLibrary.error ? <p role="alert" className={styles.savedError}>{savedLibrary.error}</p> : <>
              <div className={styles.savedToolbar}>
                <div className={styles.savedPicker}><Select id="saved-audience" label="Usar público salvo" placeholder="Buscar público pelo nome" value={selectedSaved?.id ?? ''} options={[
                  { value: '', label: 'Configuração personalizada' },
                  ...savedLibrary.items.map((entry) => ({ value: entry.id, label: entry.name })),
                ]} onChange={loadSavedAudience} /></div>
                <Button size="sm" variant="secondary" onClick={() => beginSavedAction('create')}>Salvar como novo</Button>
                {selectedSaved && <><Button size="sm" variant="tertiary" onClick={() => beginSavedAction('update')}>Atualizar salvo</Button><Button size="sm" variant="tertiary" onClick={() => beginSavedAction('remove')}>Remover dos salvos</Button></>}
              </div>
              {savedChanged && <p className={styles.allDesc}>Regras modificadas nesta prévia. O público salvo ainda mantém a configuração anterior.</p>}
              {savedAction && <div className={styles.savedForm}>
                {savedAction === 'remove' ? <p>Remover “{selectedSaved?.name}” dos salvos? Isso não altera nenhuma academia que já utilizou esse público.</p> : <Input id="saved-audience-name" name="saved-audience-name" label={savedAction === 'update' ? 'Nome do público salvo' : 'Nome do novo público'} placeholder="Ex.: Liderança · São Paulo" value={savedName} maxLength={60} onChange={(event) => setSavedName(event.target.value)} error={savedError || undefined} autoFocus />}
                {savedAction === 'update' && <p className={styles.allDesc}>As regras atuais substituirão o público salvo. Academias existentes não serão atualizadas automaticamente.</p>}
                {savedAction === 'remove' && savedError && <p role="alert" className={styles.savedError}>{savedError}</p>}
                <div className={styles.savedActions}><Button size="sm" variant="secondary" onClick={() => { setSavedAction(null); setSavedError('') }}>Cancelar {savedAction === 'remove' ? 'remoção' : 'salvamento'}</Button><Button size="sm" variant={savedAction === 'remove' ? 'destructive-primary' : 'primary'} onClick={confirmSavedAction}>{savedAction === 'remove' ? 'Confirmar remoção' : savedAction === 'update' ? 'Atualizar público salvo' : 'Salvar público reutilizável'}</Button></div>
              </div>}
            </>}
            {savedNotice && <p role="status" className={styles.savedNotice}>{savedNotice}</p>}
          </div>
        </details>
        <div className={styles.modeRow}>
          <div className={styles.modeChoices} role="group" aria-label="Modo de público">
            <button type="button" className={styles.modeCard} aria-pressed={draft.mode === 'all'} onClick={() => setMode('all')}>
              <Icon name="users-02" size={20} />
              <span><strong>Toda a organização</strong><small>Inclui todas as pessoas da base.</small></span>
              {draft.mode === 'all' && <Icon name="check-circle" size={18} />}
            </button>
            <button type="button" className={styles.modeCard} aria-pressed={draft.mode === 'segmented'} onClick={() => setMode('segmented')}>
              <Icon name="filter-lines" size={20} />
              <span><strong>Criar regra de segmentação</strong><small>Combine critérios automáticos e inclusões individuais.</small></span>
              {draft.mode === 'segmented' && <Icon name="check-circle" size={18} />}
            </button>
          </div>
          <span className={styles.modeHint} role="status">
            {draft.mode === "all"
              ? "Todas as pessoas participam, sem filtros adicionais."
              : appliedCount === 0
                ? "A regra ainda não tem critérios e inclui toda a base."
                : `${appliedCount} filtro${appliedCount === 1 ? "" : "s"} aplicado${appliedCount === 1 ? "" : "s"}.`}
          </span>
        </div>

        <div className={styles.workspace} data-mode={draft.mode}>
        <section className={styles.rulesSection} aria-label="Configurar regras">
        <header className={styles.stepHeader}>
          <span>1</span>
          <div><h3>Defina os critérios da regra</h3><p>A regra é dinâmica: ela considera a base atual e também novas pessoas que passarem a atender aos critérios.</p></div>
        </header>
        {draft.mode === "segmented" ? (
          <div className={styles.split}>
            <aside className={styles.dims} aria-label="Categorias de filtro">
              <p className={styles.dimsMeta}>
                {appliedCount > 0
                  ? `${appliedCount} aplicado${appliedCount === 1 ? "" : "s"}`
                  : "Nenhum aplicado"}
              </p>
              <ul className={styles.dimList}>
                {SEGMENT_DIMENSIONS.map((dim) => {
                  const values = draft.filters[dim.id] ?? []
                  const active = activeDim === dim.id
                  return (
                    <li key={dim.id}>
                      <button
                        type="button"
                        className={active ? styles.dimItemActive : styles.dimItem}
                        aria-current={active ? "true" : undefined}
                        onClick={() => {
                          setActiveDim(dim.id)
                          setQuery("")
                        }}
                      >
                        <span className={styles.dimLabel}>{dim.label}</span>
                        {values.length > 0 ? (
                          <span className={styles.dimCount}>{values.length}</span>
                        ) : null}
                      </button>
                      {values.length > 0 ? (
                        <div className={styles.chips}>
                          {values.map((value) => (
                            <button
                              key={value}
                              type="button"
                              className={styles.chip}
                              onClick={() => removeChip(dim.id, value)}
                              aria-label={`Remover ${value}`}
                            >
                              <span className={styles.chipText}>{value}</span>
                              <Icon name="x-close" size={12} />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </aside>

            <div className={styles.values} aria-label={`Valores de ${activeMeta?.label ?? ""}`}>
              <div className={styles.valuesHead}>
                <h4 className={styles.valuesTitle}>{activeMeta?.label}</h4>
                {selected.length > 0 ? (
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={() => setDimension(activeDim, [])}
                  >
                    Limpar
                  </button>
                ) : null}
              </div>
              <input
                type="search"
                name="audience-rule-search"
                aria-label={`Buscar valores de ${activeMeta?.label ?? 'filtro'}`}
                className={styles.search}
                placeholder={
                  isPeople
                    ? "Buscar pessoa pelo nome…"
                    : `Buscar ${activeMeta?.label.toLowerCase() ?? ""}…`
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <ul className={styles.optionList}>
                {filtered.length === 0 ? (
                  <li className={styles.empty}>Nenhum valor.</li>
                ) : isPeople ? (
                  filtered.map((value) => (
                    <li key={value}>
                      <PersonRow
                        name={value}
                        selected={selected.includes(value)}
                        onToggle={() => toggleValue(activeDim, value)}
                      />
                    </li>
                  ))
                ) : (
                  filtered.map((value) => {
                    const on = selected.includes(value)
                    return (
                      <li key={value}>
                        <button
                          type="button"
                          className={on ? styles.optionRowActive : styles.optionRow}
                          aria-pressed={on}
                          onClick={() => toggleValue(activeDim, value)}
                        >
                          <span className={styles.optionLabel}>{value}</span>
                          {on ? (
                            <Icon name="check" size={16} className={styles.check} />
                          ) : null}
                        </button>
                      </li>
                    )
                  })
                )}
              </ul>
            </div>
          </div>
        ) : (
          <div className={styles.allBanner}>
            <Icon name="users-02" size={20} />
            <div>
              <p className={styles.allTitle}>Ninguém fica de fora</p>
              <p className={styles.allDesc}>
                As {total.toLocaleString("pt-BR")} pessoas da base estão incluídas.
                Para escolher cargos, áreas ou pessoas, crie uma regra de segmentação.
              </p>
            </div>
          </div>
        )}
        {draft.mode === 'segmented' && <p className={styles.ruleHint}>Entre grupos, a regra usa “E”. Dentro do mesmo grupo, usa “OU”. Inclusões individuais são somadas ao resultado da regra.</p>}
        </section>
        <section className={styles.peopleSection} aria-label="Conferir público">
          <header className={styles.stepHeader}>
            <span>2</span>
            <div><h3>Confira o resultado</h3><p>Revise quem entra pela regra e quem foi adicionado individualmente.</p></div>
          </header>
          <div className={styles.previewHead}><h4 className={styles.valuesTitle}>Prévia do público</h4><span className={styles.demoBadge}>Base demonstrativa</span></div>
          <div className={styles.audienceSummary} role="status" aria-label={`${eligible} pessoas incluídas no total`}>
            <div><span>Por regra</span><strong>{ruleCount}</strong></div>
            <div><span>Só individual</span><strong>{individualOnlyCount}</strong></div>
            <div><span>Total</span><strong>{eligible}</strong><small> de {total}</small></div>
          </div>
          {draft.mode === 'segmented' && <SegmentedControl<'eligible' | 'include'> options={[
            { value: 'eligible', label: 'Público resultante' },
            { value: 'include', label: 'Inclusões individuais' },
          ]} value={peopleView} onChange={setPeopleView} ariaLabel="Visualização de pessoas" />}
          {peopleView === 'include' && <p className={styles.allDesc}>Adicione exceções nominais além dos critérios. Essas pessoas permanecem identificadas separadamente. {draft.includedPersonIds?.length ?? 0} inclusão(ões) configurada(s).</p>}
          <input type="search" name="audience-people-search" className={styles.search} value={peopleQuery} onChange={(event) => setPeopleQuery(event.target.value)} placeholder="Buscar nome, cargo ou área" aria-label="Buscar pessoas no público" />
          <div className={styles.peopleList}>
            {people.length === 0 && <p className={styles.allDesc}>Nenhuma pessoa encontrada.</p>}
            {people.map((person) => {
              const included = draft.mode === 'segmented' && (draft.includedPersonIds?.includes(person.id) ?? false)
              const matchedByRule = draft.mode === 'all' || ruleMatchedIds.has(person.id)
              return <div className={styles.personResult} key={person.id}>
                <span className={styles.avatarFallback} aria-hidden>{person.avatarInitials}</span>
                <span className={styles.personIdentity}><strong>{person.name}</strong><small>{person.cargo} · {person.area}</small></span>
                {peopleView === 'include' ? <Button size="sm" variant="secondary" disabled={draft.mode === 'all'} onClick={() => setDraft((previous) => ({
                  ...previous,
                  includedPersonIds: included ? previous.includedPersonIds?.filter((id) => id !== person.id) : [...(previous.includedPersonIds ?? []), person.id],
                }))} aria-label={`${included ? 'Remover inclusão de' : 'Incluir'} ${person.name}`}>{included ? 'Remover' : 'Incluir'}</Button> : <small className={included && matchedByRule ? styles.reasonBoth : included ? styles.reasonIndividual : styles.reasonRule}>{included && matchedByRule ? 'Regra + individual' : included ? 'Inclusão individual' : draft.mode === 'all' ? 'Toda a organização' : 'Regra'}</small>}
              </div>
            })}
          </div>
        </section>
        </div>
        <p className={styles.disclaimer}><Icon name="info-circle" size={14} /> Simulação local. O acesso real depende da integração com a base de pessoas.</p>
      </div>
    </Modal>
  )
}

export function AcademySegmentationModal({
  open,
  academy,
  onClose,
  onApply,
}: AcademySegmentationModalProps) {
  if (!open) return null
  const initial = academy.audience ?? DEFAULT_AUDIENCE
  return (
    <SegmentationSession
      key={`${academy.id}-${open}`}
      initial={initial}
      academyName={academy.name}
      onClose={onClose}
      onApply={(audience) => {
        onApply(audience)
        onClose()
      }}
    />
  )
}
