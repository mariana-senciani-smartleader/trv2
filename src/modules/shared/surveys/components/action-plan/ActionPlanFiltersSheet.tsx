import { useState } from 'react';
import { Button, Checkbox, Icon, Input, Sheet, Toggle } from '@smartleader/ui';
import { findPlanPerson, planPersonName } from '../../data/action-plans';
import {
  ACTION_PLAN_STATUSES,
  ACTION_PLAN_STATUS_LABELS,
  EMPTY_ACTION_PLAN_FILTERS,
  filterActionPlans,
  normalizeSearchText,
  type ActionPlanListFilters,
} from '../../rules';
import type { ActionPlan, ActionPlanViewer } from '../../types';
import { PersonAvatar } from './PersonLabel';
import styles from './ActionPlanFiltersSheet.module.css';

/** O que o painel decide · a busca da tabela fica fora, na barra. */
export type ActionPlanSheetFilters = Omit<ActionPlanListFilters, 'query'>;

type FilterCategory = 'responsibles' | 'creators' | 'statuses' | 'deleted';

const CATEGORY_LABELS: Record<FilterCategory, string> = {
  responsibles: 'Responsável',
  creators: 'Criadores',
  statuses: 'Status',
  deleted: 'Planos excluídos',
};

/** Pessoas dos planos dados + as já marcadas (pra marcação não sumir ao trocar a lista). */
function personIds(ids: readonly string[], selected: readonly string[]): string[] {
  return [...new Set([...ids, ...selected])].sort((a, b) =>
    planPersonName(a).localeCompare(planPersonName(b), 'pt-BR'),
  );
}

function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

interface PersonOptionsProps {
  id: string;
  label: string;
  searchPlaceholder: string;
  emptyLabel: string;
  ids: string[];
  value: string[];
  onChange: (value: string[]) => void;
}

/** Lado direito de uma categoria de pessoas · busca + uma linha por pessoa (foto, nome, cargo). */
function PersonOptions({ id, label, searchPlaceholder, emptyLabel, ids, value, onChange }: PersonOptionsProps) {
  const [query, setQuery] = useState('');
  const normalized = normalizeSearchText(query);
  const shown = ids.filter((personId) => {
    const person = findPlanPerson(personId);
    return normalized === '' || normalizeSearchText(`${person?.name ?? ''} ${person?.jobTitle ?? ''}`).includes(normalized);
  });

  return (
    <div className={styles.options}>
      <Input
        id={`${id}-search`}
        size="sm"
        aria-label={searchPlaceholder}
        placeholder={searchPlaceholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        iconLeading={<Icon name="search-md" size={20} />}
      />
      {shown.length === 0 ? (
        <p className={styles.empty}>{emptyLabel}</p>
      ) : (
        <ul className={styles.list} aria-label={label}>
          {shown.map((personId) => {
            const person = findPlanPerson(personId);
            const detail = person ? (person.active ? person.jobTitle : `${person.jobTitle} · Desligado(a)`) : '';
            return (
              <li key={personId} className={styles.row}>
                {/* Texto fora do Checkbox, num label irmão: o label do DS é inline-flex e
                    não encolhe, então cargo longo empurrava a lista pra rolagem lateral. */}
                <Checkbox
                  id={`${id}-${personId}`}
                  size="md"
                  aria-label={planPersonName(personId)}
                  checked={value.includes(personId)}
                  onChange={() => onChange(toggleValue(value, personId))}
                />
                <label htmlFor={`${id}-${personId}`} className={styles.person}>
                  <PersonAvatar personId={personId} size="sm" />
                  <span className={styles.personText}>
                    <span className={styles.personName}>{planPersonName(personId)}</span>
                    <span className={styles.personDetail}>{detail}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface ActionPlanFiltersSheetProps {
  open: boolean;
  /** Filtros aplicados na tabela · o rascunho nasce deles (o pai remonta por key a cada abertura). */
  applied: ActionPlanSheetFilters;
  /** Planos da pesquisa · as opções de pessoa saem dos que quem olha pode ver. */
  plans: readonly ActionPlan[];
  viewer: ActionPlanViewer;
  today: string;
  /** "Planos excluídos" é do Admin. */
  canSeeDeleted: boolean;
  onApply: (filters: ActionPlanSheetFilters) => void;
  onClose: () => void;
}

/**
 * Filtros da tabela de planos (Victor, 19/10/2026) · estrutura e comportamento do
 * Smart Filter do Smartleader, com componentes do DS: `Sheet` pela esquerda na
 * altura toda, categorias à esquerda (a aberta em destaque) e as opções dela à
 * direita, com busca nas de pessoa. Tudo mexe num rascunho: "Salvar" aplica e
 * fecha, "Limpar filtros" desmarca tudo, fechar descarta. Largura de 720px por
 * exceção local até o Sheet do DS ter "xl" (.sml-ui-pending/2026-10-19-sheet-size-xl.md).
 */
export function ActionPlanFiltersSheet({
  open,
  applied,
  plans,
  viewer,
  today,
  canSeeDeleted,
  onApply,
  onClose,
}: ActionPlanFiltersSheetProps) {
  const [draft, setDraft] = useState<ActionPlanSheetFilters>(applied);
  const [category, setCategory] = useState<FilterCategory>('responsibles');
  const set = (patch: Partial<ActionPlanSheetFilters>) => setDraft((current) => ({ ...current, ...patch }));

  /* Na lista de excluídos todo plano é "Excluído" · a categoria Status sai. */
  const categories: FilterCategory[] = ['responsibles', 'creators'];
  if (!draft.showDeleted) categories.push('statuses');
  if (canSeeDeleted) categories.push('deleted');
  const current = categories.includes(category) ? category : 'responsibles';

  /* Opções de pessoa = quem aparece nos planos que a pessoa vê na lista escolhida (ativos ou excluídos). */
  const listed = filterActionPlans(plans, viewer, { ...EMPTY_ACTION_PLAN_FILTERS, showDeleted: draft.showDeleted }, today);

  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="left"
      size="lg"
      className={styles.wide}
      title="Filtros"
      actions={
        <div className={styles.footer}>
          <Button
            variant="link-color"
            iconLeading={<Icon name="refresh-ccw-01" size={20} />}
            onClick={() => setDraft({ ...EMPTY_ACTION_PLAN_FILTERS })}
          >
            Limpar filtros
          </Button>
          <Button variant="primary" onClick={() => onApply(draft)}>
            Salvar
          </Button>
        </div>
      }
    >
      <div className={styles.layout}>
        <nav className={styles.categories} aria-label="Categorias de filtro">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={styles.category}
              data-active={item === current || undefined}
              aria-current={item === current ? 'true' : undefined}
              onClick={() => setCategory(item)}
            >
              <span>{CATEGORY_LABELS[item]}</span>
              <Icon name="chevron-right" size={20} />
            </button>
          ))}
        </nav>

        {current === 'responsibles' && (
          <PersonOptions
            key="responsibles"
            id="action-plan-filter-responsibles"
            label="Responsáveis"
            searchPlaceholder="Buscar responsáveis"
            emptyLabel="Nenhum responsável encontrado."
            ids={personIds(
              listed.map((plan) => plan.responsibleId),
              draft.responsibleIds,
            )}
            value={draft.responsibleIds}
            onChange={(responsibleIds) => set({ responsibleIds })}
          />
        )}
        {current === 'creators' && (
          <PersonOptions
            key="creators"
            id="action-plan-filter-creators"
            label="Criadores"
            searchPlaceholder="Buscar criadores"
            emptyLabel="Nenhum criador encontrado."
            ids={personIds(
              listed.map((plan) => plan.creatorId),
              draft.creatorIds,
            )}
            value={draft.creatorIds}
            onChange={(creatorIds) => set({ creatorIds })}
          />
        )}
        {current === 'statuses' && (
          <div className={styles.options}>
            <ul className={styles.list} aria-label="Status">
              {ACTION_PLAN_STATUSES.map((status) => (
                <li key={status} className={styles.row}>
                  <Checkbox
                    size="md"
                    checked={draft.statuses.includes(status)}
                    onChange={() => set({ statuses: toggleValue(draft.statuses, status) })}
                  >
                    {ACTION_PLAN_STATUS_LABELS[status]}
                  </Checkbox>
                </li>
              ))}
            </ul>
          </div>
        )}
        {current === 'deleted' && (
          <div className={styles.options}>
            <Toggle
              size="sm"
              label="Mostrar só os planos excluídos"
              supportingText="A tabela passa a listar só os excluídos, que abrem em leitura com o histórico de quem excluiu."
              checked={draft.showDeleted}
              onChange={(showDeleted) => set({ showDeleted, statuses: [] })}
            />
          </div>
        )}
      </div>
    </Sheet>
  );
}
