import { useState } from 'react';
import { Badge, Button, Checkbox, Icon, Input, Sheet } from '@smartleader/ui';
import { personById } from '../../data/people';
import { countLabel } from '../../rules/share';
import {
  EMPTY_FILTERS,
  EXCEPTION_FILTER_CATEGORIES,
  activeFilterCount,
  matchFilter,
  selectionOf,
  type ExceptionsFilter,
  type FilterCategory,
} from '../../rules/exceptionsFilter';
import { PersonSummary } from './PersonSummary';
import styles from './SmartFilterSheet.module.css';

export interface SmartFilterSheetProps {
  open: boolean;
  onClose: () => void;
  /** Filtro salvo e os avaliados que casaram com ele · entram nas exceções. Limpar
   *  aplica na hora com filtro vazio, e quem veio do filtro sai da lista. */
  onApply: (filter: ExceptionsFilter, evaluateeIds: string[]) => void;
  /** Filtro aplicado · o drawer abre com ele marcado. */
  applied: ExceptionsFilter;
  /** Quem não tem resultado fica de fora quando o toggle da regra está ligado. */
  skipWithoutResult: boolean;
  /** Faixa à esquerda do modal onde o drawer abre (prop `container` do DS). */
  container: HTMLElement | null;
}

/**
 * Smart Filter das exceções · layout do Smart Filter da produção: `Sheet`
 * da esquerda, categorias à esquerda, busca e valores à direita, rodapé
 * "Limpar Filtro · Salvar". O rodapé mostra ao vivo quantos avaliados o filtro
 * encontra, e o "Salvar" adiciona esses avaliados às exceções. O filtro fica
 * aplicado: reabrir mostra o que foi marcado, e salvar outro filtro ou limpar
 * tira da lista quem veio do filtro anterior sem papel alterado.
 */
export function SmartFilterSheet({
  open,
  onClose,
  onApply,
  applied,
  skipWithoutResult,
  container,
}: SmartFilterSheetProps) {
  const categories = EXCEPTION_FILTER_CATEGORIES;
  const [draft, setDraft] = useState<ExceptionsFilter>(EMPTY_FILTERS);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(categories[0].id);

  /* Reset no render quando o drawer abre · "adjusting state on prop change" do
     React docs, sem effect (invariante #10). */
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(applied);
      setSearch('');
      setActiveId(categories[0].id);
    }
  }

  const active = categories.find((category) => category.id === activeId) ?? categories[0];
  const filterCount = activeFilterCount(draft);
  const matched = matchFilter(draft).filter((person) => !(skipWithoutResult && !person.hasResult));

  const setSelection = (category: FilterCategory, values: string[]) =>
    setDraft((prev) => ({ ...prev, [category.id]: values }));

  const selection = selectionOf(draft, active);
  const query = search.trim().toLowerCase();
  const visible = active.options.filter((option) => {
    if (query === '') return true;
    const person = option.personId ? personById(option.personId) : undefined;
    const text = person ? `${person.name} ${person.jobTitle} ${person.department}` : option.label;
    return text.toLowerCase().includes(query);
  });
  const allSelected = active.options.length > 0 && selection.length === active.options.length;

  const actions = (
    <div className={styles.footer}>
      <Button
        variant="link-gray"
        iconLeading={<Icon name="refresh-ccw-01" size={18} />}
        onClick={() => {
          /* Limpa e já aplica · quem veio do filtro sai da lista sem precisar salvar. */
          setDraft(EMPTY_FILTERS);
          onApply(EMPTY_FILTERS, []);
        }}
        disabled={filterCount === 0 && activeFilterCount(applied) === 0}
      >
        Limpar Filtro
      </Button>
      <span className={styles.footerCount} aria-live="polite">
        {filterCount === 0
          ? 'Nenhum filtro'
          : countLabel(matched.length, 'avaliado encontrado', 'avaliados encontrados')}
      </span>
      <Button
        variant="primary"
        /* Sem filtro marcado, salvar só faz sentido se havia filtro aplicado (equivale a limpar). */
        disabled={filterCount === 0 ? activeFilterCount(applied) === 0 : matched.length === 0}
        onClick={() => {
          onApply(draft, matched.map((person) => person.id));
          onClose();
        }}
      >
        Salvar
      </Button>
    </div>
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="left"
      size="lg"
      title="Smart Filter"
      actions={actions}
      container={container}
    >
      <div className={styles.columns}>
        <div className={styles.categories}>
          {categories.map((category) => {
            const picked = selectionOf(draft, category).length;
            const isActive = category.id === active.id;
            return (
              <button
                key={category.id}
                type="button"
                className={styles.category}
                data-active={isActive || undefined}
                aria-pressed={isActive}
                onClick={() => {
                  setActiveId(category.id);
                  setSearch('');
                }}
              >
                <Icon name={category.icon} size={16} className={styles.categoryIcon} />
                <span className={styles.categoryLabel}>{category.label}</span>
                {picked > 0 && (
                  <Badge type="badge-color" color="brand" size="sm">
                    {picked}
                  </Badge>
                )}
                <Icon name="chevron-right" size={16} className={styles.categoryChevron} />
              </button>
            );
          })}
        </div>

        <div className={styles.values}>
          <p className={styles.valuesTitle}>{active.label}</p>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Buscar ${active.label.toLowerCase()}`}
            aria-label={`Buscar ${active.label.toLowerCase()}`}
          />

          <div className={styles.selectAllRow}>
            <Checkbox
              checked={allSelected}
              indeterminate={selection.length > 0 && !allSelected}
              onChange={(checked) => setSelection(active, checked ? active.options.map((option) => option.value) : [])}
            >
              Selecionar tudo
            </Checkbox>
          </div>

          <div className={styles.optionList} role="group" aria-label={active.label}>
            {visible.length === 0 ? (
              <p className={styles.empty}>Nenhuma opção encontrada.</p>
            ) : (
              visible.map((option) => {
                const person = option.personId ? personById(option.personId) : undefined;
                const checked = selection.includes(option.value);
                return (
                  <div key={option.value} className={styles.option}>
                    <Checkbox
                      checked={checked}
                      onChange={(next) =>
                        setSelection(
                          active,
                          next ? [...selection, option.value] : selection.filter((value) => value !== option.value),
                        )
                      }
                    >
                      {person ? <PersonSummary person={person} /> : option.label}
                    </Checkbox>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
