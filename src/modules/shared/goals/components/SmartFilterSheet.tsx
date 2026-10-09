import { useState } from 'react';
import { Badge, Button, Checkbox, Icon, Input, Radio, Sheet } from '@smartleader/ui';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  isCategoryActive,
  selectionOf,
  type FilterCategory,
  type GoalFilters,
} from './smartFilter';
import styles from './SmartFilterSheet.module.css';

/** Acima disso o painel de valores ganha busca · os 12 meses e as listas fixas
 *  cabem sem ela; líderes e lotes de importação crescem com a base. */
const SEARCH_THRESHOLD = 12;

export interface SmartFilterSheetProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: GoalFilters) => void;
  applied: GoalFilters;
  /** Categorias que o perfil vê · `categoriesFor` em `smartFilter.ts`. */
  categories: FilterCategory[];
}

/**
 * Smart Filter da lista de Metas · drawer lateral (padrão do DS · `Sheet` da
 * esquerda com backdrop escuro).
 *
 * As OPÇÕES são as do filtro de Metas em produção (período, ano fiscal, agrupar
 * por, tipo de meta, estrutura, líderes, equipe, confiança, aceite) mais "Metas
 * em massa" (lotes importados). O LAYOUT é o do DS 4: coluna
 * de categorias à esquerda, valores da categoria escolhida à direita, rodapé
 * "Limpar Filtro · N filtros · Salvar".
 *
 * Escolha única vira rádio; múltipla vira checkbox com "Selecionar tudo".
 */
export function SmartFilterSheet({ open, onClose, onApply, applied, categories }: SmartFilterSheetProps) {
  const [draft, setDraft] = useState<GoalFilters>(applied);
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
        iconLeading={<Icon name="refresh-ccw-01" size={18} />}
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
            iconLeading={<Icon name="search-md" size={18} />}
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
          /* Lotes quebram em duas linhas (data · arquivo · quantidade) · mais
             respiro entre eles pra cada lote ler como um bloco. */
          data-spacious={active.id === 'mass-import' || undefined}
          role={active.mode === 'single' ? 'radiogroup' : 'group'}
          aria-label={active.label}
        >
          {visible.length === 0 ? (
            <p className={styles.empty}>
              {active.options.length === 0
                ? active.id === 'mass-import'
                  ? 'Nenhuma importação em massa ainda.'
                  : 'Nenhuma opção disponível.'
                : 'Nenhuma opção encontrada.'}
            </p>
          ) : active.mode === 'single' ? (
            visible.map((opt) => (
              <Radio
                key={opt.value}
                name={`goal-filter-${active.id}`}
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
          {values ?? <p className={styles.empty}>Nenhum filtro disponível para o seu perfil.</p>}
        </div>
      </div>
    </Sheet>
  );
}
