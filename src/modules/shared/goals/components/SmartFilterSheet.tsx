import { useMemo, useState } from 'react';
import { Badge, Button, Checkbox, Icon, Input, Sheet } from '@smartleader/ui';
import {
  EMPTY_FILTERS,
  activeFilterCount,
  type GoalFilters,
  type ImportBatch,
} from './smartFilter';
import styles from './SmartFilterSheet.module.css';

export interface SmartFilterSheetProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: GoalFilters) => void;
  applied: GoalFilters;
  /** Lotes de importação disponíveis (data/hora). */
  batches: ImportBatch[];
  /** "Metas em massa" só aparece para Administrador (Fase 2 do card). */
  isAdmin: boolean;
}

/**
 * Smart Filter da lista de Metas · drawer lateral (padrão do DS · `Sheet` da
 * esquerda com backdrop escuro).
 *
 * Categoria única **"Metas em massa"** (Fase 2 do card, exclusiva de
 * Administrador): recorta pelas metas importadas, por lote (data e hora) · o
 * mesmo carimbo do card. Painel de valores: busca no topo, "Selecionar tudo" e
 * a lista de lotes. Rodapé "Limpar Filtro · N de M selecionado · Salvar".
 */
export function SmartFilterSheet({
  open,
  onClose,
  onApply,
  applied,
  batches,
  isAdmin,
}: SmartFilterSheetProps) {
  const [draft, setDraft] = useState<GoalFilters>(applied);
  const [search, setSearch] = useState('');

  /* Reset no render quando o drawer abre · padrão "adjusting state on prop
     change" do React docs (setState no render, não em effect · invariante #10). */
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(applied);
      setSearch('');
    }
  }

  const options = useMemo(
    () =>
      batches.map((b) => ({
        value: b.stamp,
        label: `${b.stamp} · ${b.count} metas`,
        checked: draft.massImportStamps.includes(b.stamp),
      })),
    [batches, draft],
  );

  const visibleOptions = options.filter(
    (o) => search.trim() === '' || o.label.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const selectedCount = draft.massImportStamps.length;
  const allSelected = batches.length > 0 && selectedCount === batches.length;

  const toggleOption = (value: string, checked: boolean) => {
    setDraft((prev) => ({
      massImportStamps: checked
        ? [...prev.massImportStamps, value]
        : prev.massImportStamps.filter((s) => s !== value),
    }));
  };

  const toggleAll = (checked: boolean) => {
    setDraft({ massImportStamps: checked ? batches.map((b) => b.stamp) : [] });
  };

  const totalCount = activeFilterCount(draft);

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
        {selectedCount} de {batches.length} selecionado{selectedCount === 1 ? '' : 's'}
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

  return (
    <Sheet open={open} onClose={onClose} side="left" size="lg" title="Smart Filter" actions={actions}>
      <div className={styles.columns}>
        {/* Coluna de categorias · só "Metas em massa" (admin). */}
        <div className={styles.categories}>
          {isAdmin && (
            <button type="button" className={styles.category} data-active>
              <Icon name="upload-01" size={16} className={styles.categoryIcon} />
              <span className={styles.categoryLabel}>Metas em massa</span>
              {selectedCount > 0 && (
                <Badge type="badge-color" color="brand" size="sm">
                  {selectedCount}
                </Badge>
              )}
              <Icon name="chevron-right" size={16} className={styles.categoryChevron} />
            </button>
          )}
        </div>

        {/* Painel de valores */}
        <div className={styles.values}>
          {isAdmin ? (
            <>
              {/* Busca no topo, acima de tudo. */}
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar importação"
                iconLeading={<Icon name="search-md" size={18} />}
                aria-label="Buscar importação por data e hora"
              />

              {/* Único controle: selecionar tudo · desmarca quando tudo marcado. */}
              <div className={styles.selectAllRow}>
                <Checkbox
                  checked={allSelected}
                  indeterminate={selectedCount > 0 && !allSelected}
                  onChange={toggleAll}
                  disabled={batches.length === 0}
                >
                  Selecionar tudo
                </Checkbox>
              </div>

              <div className={styles.optionList}>
                {visibleOptions.length === 0 ? (
                  <p className={styles.empty}>
                    {batches.length === 0
                      ? 'Nenhuma importação em massa ainda.'
                      : 'Nenhuma importação encontrada.'}
                  </p>
                ) : (
                  visibleOptions.map((opt) => (
                    <Checkbox
                      key={opt.value}
                      checked={opt.checked}
                      onChange={(checked) => toggleOption(opt.value, checked)}
                    >
                      {opt.label}
                    </Checkbox>
                  ))
                )}
              </div>
            </>
          ) : (
            <p className={styles.empty}>Nenhum filtro disponível para o seu perfil.</p>
          )}
        </div>
      </div>
    </Sheet>
  );
}
