import { useMemo, useState } from 'react';
import { Checkbox, Icon, Input } from '@smartleader/ui';
import styles from './FacilitadorPickerModal.module.css';

/* Estrutura dos filtros · cada categoria mapeia pra uma chave do filterState
   e tem uma lista de valores possíveis. */
export interface FilterCategory {
  id: keyof FilterState;
  label: string;
  /** Label da entry singular pro search placeholder (ex · "área" → "Pesquisar área..."). */
  singular: string;
  options: string[];
}

export interface FilterState {
  hierarquia: Set<string>;
  lider: Set<string>;
  cargo: Set<string>;
  nivelCargo: Set<string>;
  area: Set<string>;
  unidade: Set<string>;
  regional: Set<string>;
  diretoria: Set<string>;
  celula: Set<string>;
  turno: Set<string>;
  tempoCasa: Set<string>;
}

export function emptyFilterState(): FilterState {
  return {
    hierarquia: new Set(),
    lider: new Set(),
    cargo: new Set(),
    nivelCargo: new Set(),
    area: new Set(),
    unidade: new Set(),
    regional: new Set(),
    diretoria: new Set(),
    celula: new Set(),
    turno: new Set(),
    tempoCasa: new Set(),
  };
}

export interface FacilitadoresFilterSidebarProps {
  categories: FilterCategory[];
  state: FilterState;
  onChange: (state: FilterState) => void;
  onClear: () => void;
}

/* Sidebar de filtros · 2 modos:
   · `list` · mostra lista de categorias com badges de contagem
   · `drilldown` · click numa categoria troca pro modo drilldown · back arrow,
     search da categoria, checkbox list das opções

   Transição animada via key-remount no `.stage` + 2 keyframes CSS
   (slide-in-right / slide-in-left). Matches Phase F pattern.
   Respeita prefers-reduced-motion. */
export function FacilitadoresFilterSidebar({
  categories,
  state,
  onChange,
  onClear,
}: FacilitadoresFilterSidebarProps) {
  /* null = list mode · string (categoryId) = drilldown mode. */
  const [activeCategoryId, setActiveCategoryId] = useState<keyof FilterState | null>(null);
  /* Direction · 'forward' = entrando no drilldown · 'backward' = voltando.
     Pattern de Phase F · state-during-render sincroniza com mudança. */
  const [prevActiveId, setPrevActiveId] = useState<keyof FilterState | null>(null);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  if (prevActiveId !== activeCategoryId) {
    /* null → string · forward (drill down) · string → null · backward (volta) */
    setDirection(activeCategoryId !== null ? 'forward' : 'backward');
    setPrevActiveId(activeCategoryId);
  }

  function selectedCountForCategory(catId: keyof FilterState): number {
    return state[catId].size;
  }

  function toggleValue(catId: keyof FilterState, value: string) {
    const newSet = new Set(state[catId]);
    if (newSet.has(value)) newSet.delete(value);
    else newSet.add(value);
    onChange({ ...state, [catId]: newSet });
  }

  const hasAnyFilter = categories.some(
    (c) => selectedCountForCategory(c.id) > 0,
  );

  const activeCategory =
    activeCategoryId != null
      ? categories.find((c) => c.id === activeCategoryId) ?? null
      : null;

  return (
    <aside className={styles.filterSidebar} aria-label="Filtros de colaboradores">
      <div className={styles.filterStageWrap}>
        <div
          className={styles.filterStage}
          /* key força remount no toggle list ↔ drilldown · CSS animação
             dispara naturalmente no mount. */
          key={activeCategoryId ?? '__list__'}
          data-direction={direction}
        >
          {activeCategory == null ? (
            <FilterListView
              categories={categories}
              countFor={selectedCountForCategory}
              onSelectCategory={(id) => setActiveCategoryId(id)}
            />
          ) : (
            <FilterDrilldownView
              category={activeCategory}
              selected={state[activeCategory.id]}
              onToggleValue={(v) => toggleValue(activeCategory.id, v)}
              onBack={() => setActiveCategoryId(null)}
            />
          )}
        </div>
      </div>

      <footer className={styles.filterSidebarFooter}>
        <button
          type="button"
          className={styles.filterClearBtn}
          onClick={onClear}
          disabled={!hasAnyFilter}
        >
          <Icon name="refresh-ccw-01" size={16} />
          Limpar tudo
        </button>
      </footer>
    </aside>
  );
}

/* ─── List view · lista de categorias ──────────────────────────── */

interface FilterListViewProps {
  categories: FilterCategory[];
  countFor: (id: keyof FilterState) => number;
  onSelectCategory: (id: keyof FilterState) => void;
}

function FilterListView({ categories, countFor, onSelectCategory }: FilterListViewProps) {
  return (
    <>
      <header className={styles.filterSidebarHeader}>
        <Icon name="filter-lines" size={20} />
        <span className={styles.filterSidebarTitle}>Filtros</span>
      </header>
      <nav className={styles.filterCategories}>
        {categories.map((cat) => {
          const count = countFor(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              className={styles.filterCategoryHeader}
              onClick={() => onSelectCategory(cat.id)}
            >
              <span className={styles.filterCategoryLabel}>
                {cat.label}
                {count > 0 && (
                  <span className={styles.filterCategoryBadge}>{count}</span>
                )}
              </span>
              <Icon
                name="chevron-right"
                size={16}
                className={styles.filterCategoryChevron}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}

/* ─── Drill-down view · opções da categoria selecionada ─────────── */

interface FilterDrilldownViewProps {
  category: FilterCategory;
  selected: Set<string>;
  onToggleValue: (value: string) => void;
  onBack: () => void;
}

function FilterDrilldownView({
  category,
  selected,
  onToggleValue,
  onBack,
}: FilterDrilldownViewProps) {
  const [search, setSearch] = useState('');
  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return category.options;
    return category.options.filter((o) => o.toLowerCase().includes(q));
  }, [category.options, search]);

  return (
    <>
      <header className={styles.filterDrilldownHeader}>
        <button
          type="button"
          className={styles.filterBackBtn}
          onClick={onBack}
          aria-label="Voltar pra lista de filtros"
        >
          <Icon name="arrow-left" size={16} />
        </button>
        <span className={styles.filterSidebarTitle}>{category.label}</span>
      </header>
      <div className={styles.filterDrilldownSearch}>
        <Input
          size="sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Pesquisar ${category.singular}...`}
          iconLeading={<Icon name="search-lg" size={16} />}
          aria-label={`Pesquisar ${category.singular}`}
        />
      </div>
      <div className={styles.filterDrilldownList}>
        {filteredOptions.length === 0 && (
          <p className={styles.filterDrilldownEmpty}>
            Nenhum resultado para "{search}"
          </p>
        )}
        {filteredOptions.map((opt) => (
          <Checkbox
            key={opt}
            checked={selected.has(opt)}
            onChange={() => onToggleValue(opt)}
          >
            {opt}
          </Checkbox>
        ))}
      </div>
    </>
  );
}
