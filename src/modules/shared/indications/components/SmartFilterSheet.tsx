import { useState } from 'react';
import { Badge, Button, Checkbox, Icon, Input, Radio, Sheet } from '@smartleader/ui';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  isCategoryActive,
  selectionOf,
  type FilterCategory,
  type IndicationFilters,
} from './smartFilter';
import styles from './SmartFilterSheet.module.css';

/** Acima disso o painel de valores ganha busca · áreas, unidades e líderes
 *  crescem com a base do cliente. */
const SEARCH_THRESHOLD = 12;

export interface SmartFilterSheetProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: IndicationFilters) => void;
  applied: IndicationFilters;
  /** Categorias que o perfil vê · `categoriesFor` em `smartFilter.ts`. */
  categories: FilterCategory[];
}

/**
 * Filtro Smart da Validação das Indicações · cópia do Smart Filter de Metas em
 * massa (`shared/goals/components/SmartFilterSheet.tsx`, PR #83), mesmo layout
 * do DS 4: `Sheet` da esquerda, categorias à esquerda, valores à direita,
 * rodapé "Limpar Filtro · N filtros · Salvar". Quando o PR #83 entrar na main,
 * os dois viram um só. O pedido do componente composto no @smartleader/ui
 * está em `.sml-ui-pending/2026-10-20-smart-filter-composite.md` (o
 * `SmartFilter` legado do pacote está com os tokens quebrados).
 *
 * Escolha única vira rádio; múltipla vira checkbox com "Selecionar tudo".
 */
export function SmartFilterSheet({ open, onClose, onApply, applied, categories }: SmartFilterSheetProps) {
  const [draft, setDraft] = useState<IndicationFilters>(applied);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(categories[0]?.id);

  /* Reset no render quando o drawer abre · padrão "adjusting state on prop
     change" do React docs (setState no render, não em effect · invariante #10).
     Abre na primeira categoria aplicada, pra quem chega filtrado ver o porquê. */
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(applied);
      setSearch('');
      setActiveId((categories.find((c) => isCategoryActive(applied, c)) ?? categories[0])?.id);
    }
  }

  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  const selectCategory = (category: FilterCategory) => {
    setActiveId(category.id);
    setSearch('');
  };

  const setSelection = (category: FilterCategory, values: string[]) =>
    setDraft((prev) => ({ ...prev, [category.id]: values }));

  const totalCount = activeFilterCount(draft, categories);

  const actions = (
    <div className={styles.footer}>
      <Button
        variant="link-gray"
        iconLeading={<Icon name="refresh-ccw-01" size={20} />}
        onClick={() => setDraft(EMPTY_FILTERS)}
        disabled={totalCount === 0}
      >
        Limpar Filtro
      </Button>
      <span className={styles.footerCount}>
        {totalCount === 0 ? 'Nenhum filtro' : `${totalCount} ${totalCount === 1 ? 'filtro' : 'filtros'}`}
      </span>
      <Button
        variant="primary"
        onClick={() => {
          onApply(draft);
          onClose();
        }}
      >
        Salvar
      </Button>
    </div>
  );

  let values = null;
  if (active) {
    const selection = selectionOf(draft, active);
    const query = search.trim().toLowerCase();
    const visible = active.options.filter((o) => query === '' || o.label.toLowerCase().includes(query));
    const allSelected = active.options.length > 0 && selection.length === active.options.length;

    values = (
      <>
        <p className={styles.valuesTitle}>{active.label}</p>

        {active.options.length > SEARCH_THRESHOLD && (
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Buscar em ${active.label.toLowerCase()}`}
            iconLeading={<Icon name="search-md" size={20} />}
            aria-label={`Buscar em ${active.label}`}
          />
        )}

        {active.mode === 'multi' && (
          <div className={styles.selectAllRow}>
            <Checkbox
              checked={allSelected}
              indeterminate={selection.length > 0 && !allSelected}
              onChange={(checked) => setSelection(active, checked ? active.options.map((o) => o.value) : [])}
              disabled={active.options.length === 0}
            >
              Selecionar tudo
            </Checkbox>
          </div>
        )}

        <div
          className={styles.optionList}
          role={active.mode === 'single' ? 'radiogroup' : 'group'}
          aria-label={active.label}
        >
          {visible.length === 0 ? (
            <p className={styles.empty}>
              {active.options.length === 0 ? 'Nenhuma opção disponível.' : 'Nenhuma opção encontrada.'}
            </p>
          ) : active.mode === 'single' ? (
            visible.map((opt) => (
              <Radio
                key={opt.value}
                name={`indication-filter-${active.id}`}
                value={opt.value}
                checked={selection[0] === opt.value}
                onChange={() => setSelection(active, [opt.value])}
              >
                {opt.label}
              </Radio>
            ))
          ) : (
            visible.map((opt) => (
              <Checkbox
                key={opt.value}
                checked={selection.includes(opt.value)}
                onChange={(checked) =>
                  setSelection(
                    active,
                    checked ? [...selection, opt.value] : selection.filter((v) => v !== opt.value),
                  )
                }
              >
                {opt.label}
              </Checkbox>
            ))
          )}
        </div>
      </>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} side="left" size="lg" title="Smart Filter" actions={actions}>
      <div className={styles.columns}>
        {/* Coluna de categorias · a ativa destacada; contador nas de escolha
            múltipla, ponto nas de escolha única fora do padrão. */}
        <div className={styles.categories}>
          {categories.map((category) => {
            const selection = draft[category.id] ?? [];
            const changed = isCategoryActive(draft, category);
            return (
              <button
                key={category.id}
                type="button"
                className={styles.category}
                data-active={category.id === active?.id || undefined}
                aria-pressed={category.id === active?.id}
                onClick={() => selectCategory(category)}
              >
                <Icon name={category.icon} size={16} className={styles.categoryIcon} />
                <span className={styles.categoryLabel}>{category.label}</span>
                {changed &&
                  (category.mode === 'multi' ? (
                    <Badge type="badge-color" color="brand" size="sm">
                      {selection.length}
                    </Badge>
                  ) : (
                    <span className={styles.changedDot} role="img" aria-label="alterado" />
                  ))}
                <Icon name="chevron-right" size={16} className={styles.categoryChevron} />
              </button>
            );
          })}
        </div>

        {/* Painel de valores da categoria escolhida */}
        <div className={styles.values}>
          {values ?? <p className={styles.empty}>Nenhum filtro disponível.</p>}
        </div>
      </div>
    </Sheet>
  );
}
