import { useState } from 'react';
import { Badge, Button, Checkbox, Icon, Input, Sheet, type IconName } from '@smartleader/ui';
import type { KeyResult } from '../types';
import {
  availableDimensions,
  computeDimensionCounts,
  countMarkedDimensions,
  countMarkedValues,
  krMatchesOkrFilter,
  valuesOfDimension,
  type OkrFilterContext,
  type OkrFilterDimension,
  type OkrFilterDimensionId,
  type OkrScopeFilter,
} from '../logic/smartFilter';
import styles from '../styles/smartFilterSheet.module.css';

/** Acima disto a lista de valores ganha busca · abaixo, procurar com o olho é mais rápido. */
const LIMIAR_DE_BUSCA = 8;

/**
 * Ícone de cada dimensão · onze rótulos só de texto viram uma parede, e o ícone é
 * o que deixa o olho voltar pra "Responsável" sem reler a coluna inteira. Mesmo
 * papel que ele tem no Smart Filter das Indicações.
 *
 * Mora AQUI e não em `logic/smartFilter.ts` porque nome de ícone é apresentação,
 * não regra · o arquivo de regra é TS puro e não deve conhecer o pacote de UI
 * (invariante 17: se muda com o framework, não é regra).
 */
const ICONE: Record<OkrFilterDimensionId, IconName> = {
  /* O status é "quanto tempo desde o último check-in", não um estado parado. */
  status: 'clock-refresh',
  teams: 'users-01',
  responsibles: 'user-01',
  /* Gestor é a pessoa que CONFERE · o check distingue de "Responsável". */
  managers: 'user-check-01',
  /* Nível declarado em três degraus · o ponteiro lê como "alto/médio/baixo". */
  confidence: 'speedometer-02',
  /* Tipo é Organização × Time · o prédio é o que separa os dois. */
  ownerType: 'building-01',
  decomposition: 'git-branch-01',
  result: 'trend-up-01',
  /* "Meus OKRs" · o marcador do que é meu. */
  scope: 'bookmark',
  locks: 'lock-01',
  /* Encerrado e excluído · o que saiu de circulação sem deixar de existir. */
  situation: 'archive',
};

interface OkrSmartFilterSheetProps {
  open: boolean;
  onClose: () => void;
  /** O recorte APLICADO · o que a tela está usando agora. */
  value: OkrScopeFilter;
  onApply: (next: OkrScopeFilter) => void;
  /** Universo que o filtro recorta · dele saem as contagens e o alcance. */
  krs: KeyResult[];
  ctx: OkrFilterContext;
}

/**
 * Filtro Smart do módulo de OKR.
 *
 * **Gaveta, não dropdown.** É o padrão do Smart Filter no sistema, com dois
 * precedentes já no app · `shared/indications/components/SmartFilterSheet.tsx` e
 * `shared/goals/components/SmartFilterSheet.tsx` (PR #83): `Sheet` da esquerda,
 * dimensões à esquerda, valores à direita, rodapé "Limpar · contagem · Salvar".
 *
 * A versão anterior desta tela abria num `Popover` e navegava em DOIS NÍVEIS
 * (entrava numa dimensão e voltava). O argumento escrito era "onze dimensões não
 * cabem num painel" · e era verdade do dropdown estreito, não do filtro. Na gaveta
 * `lg` as onze cabem numa coluna, e as duas colunas lado a lado respondem "o que
 * está filtrado" e "por qual valor" ao mesmo tempo, sem ir e voltar.
 *
 * Aquela versão também ficava **transparente**: o CSS zerava o fundo do `Popover`
 * apostando que o `SmartFilter` do pacote traria a própria casca, e ele não traz ·
 * o componente legado usa tokens que não existem mais (ver
 * `.sml-ui-pending/2026-10-20-smart-filter-composite.md`). A casca aqui é o `Sheet`,
 * que é Tier 1 e tokenizado.
 *
 * **Salvar é explícito.** O rascunho vive aqui dentro: marcar cinco times com a
 * tela recalculando a cada clique mostraria quatro recortes que ninguém pediu.
 */
export default function OkrSmartFilterSheet({
  open,
  onClose,
  value,
  onApply,
  krs,
  ctx,
}: OkrSmartFilterSheetProps) {
  const dimensions = availableDimensions(ctx);
  const [draft, setDraft] = useState<OkrScopeFilter>(value);
  const [activeId, setActiveId] = useState(dimensions[0]?.id);
  const [search, setSearch] = useState('');

  /* Reset no render quando a gaveta abre · padrão "adjusting state on prop change"
     do React docs (setState no render, não em efeito · invariante #10). Abre na
     primeira dimensão JÁ MARCADA, pra quem chega filtrado ver logo o porquê. */
  const [estavaAberta, setEstavaAberta] = useState(open);
  if (open !== estavaAberta) {
    setEstavaAberta(open);
    if (open) {
      setDraft(value);
      setSearch('');
      const marcada = dimensions.find(d => (value[d.id]?.length ?? 0) > 0);
      setActiveId((marcada ?? dimensions[0])?.id);
    }
  }

  const active = dimensions.find(d => d.id === activeId) ?? dimensions[0];
  const counts = computeDimensionCounts(krs, ctx);

  const selecionar = (dimension: OkrFilterDimension) => {
    setActiveId(dimension.id);
    setSearch('');
  };

  const marcar = (dimension: OkrFilterDimension, values: string[]) =>
    setDraft(prev => ({ ...prev, [dimension.id]: values }));

  const marcadasNoRascunho = countMarkedDimensions(draft);
  const valoresNoRascunho = countMarkedValues(draft);
  /* Alcance do RASCUNHO, não do aplicado · com a gaveta aberta o número precisa
     responder "o que eu vou ver se salvar", senão ele descreve um recorte que a
     pessoa já deixou pra trás. */
  const alcance = krs.filter(kr => krMatchesOkrFilter(kr, draft, ctx)).length;

  const actions = (
    <div className={styles.footer}>
      <Button
        variant="link-gray"
        iconLeading={<Icon name="refresh-ccw-01" size={20} aria-hidden="true" />}
        onClick={() => setDraft({})}
        disabled={marcadasNoRascunho === 0}
      >
        Limpar filtro
      </Button>
      {/* O recorte em número, colado nos botões · é o que o Limpar desfaz, e saber
          disso antes de clicar é o ponto. Sem filtro a frase diz "sem filtro", não
          "0 filtros": vazio aqui significa o ciclo inteiro. */}
      <span className={styles.footerCount}>
        <strong className={styles.footerReach}>{alcance}</strong> {alcance === 1 ? 'KR' : 'KRs'} ·{' '}
        {marcadasNoRascunho === 0
          ? 'sem filtro'
          : `${valoresNoRascunho} ${valoresNoRascunho === 1 ? 'valor' : 'valores'} em ${marcadasNoRascunho} ${marcadasNoRascunho === 1 ? 'filtro' : 'filtros'}`}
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

  let painelDeValores = null;
  if (active) {
    const todos = valuesOfDimension(active.id, ctx);
    const marcados = draft[active.id] ?? [];
    const busca = search.trim().toLowerCase();
    const visiveis = todos.filter(v => busca === '' || v.toLowerCase().includes(busca));
    const todosMarcados = todos.length > 0 && marcados.length === todos.length;

    painelDeValores = (
      <>
        <p className={styles.valuesTitle}>{active.label}</p>

        {todos.length > LIMIAR_DE_BUSCA && (
          <Input
            id={`okr-smart-filter-${active.id}`}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Buscar ${active.searchLabel}`}
            iconLeading={<Icon name="search-md" size={20} aria-hidden="true" />}
            aria-label={`Buscar ${active.searchLabel}`}
          />
        )}

        <div className={styles.selectAllRow}>
          <Checkbox
            checked={todosMarcados}
            indeterminate={marcados.length > 0 && !todosMarcados}
            onChange={checked => marcar(active, checked ? [...todos] : [])}
            disabled={todos.length === 0}
          >
            Selecionar todos
          </Checkbox>
        </div>

        <div className={styles.optionList} role="group" aria-label={active.label}>
          {visiveis.length === 0 ? (
            <p className={styles.empty}>
              {todos.length === 0 ? 'Nenhum valor neste ciclo.' : 'Nada encontrado nesta busca.'}
            </p>
          ) : (
            visiveis.map(v => (
              <label key={v} className={styles.option}>
                <Checkbox
                  checked={marcados.includes(v)}
                  onChange={checked =>
                    marcar(active, checked ? [...marcados, v] : marcados.filter(x => x !== v))
                  }
                >
                  {v}
                </Checkbox>
                {/* Quantos KRs o valor alcança · contado sobre o ciclo e SEM aplicar
                    o recorte em curso. O número responde "quanto existe disso", não
                    "quanto sobra do que já marquei" · com o recorte aplicado, marcar
                    um time zeraria os outros e o painel viraria beco sem saída. */}
                <span className={styles.optionCount}>{counts.get(`${active.id}|${v}`) ?? 0}</span>
              </label>
            ))
          )}
        </div>
      </>
    );
  }

  return (
    <Sheet open={open} onClose={onClose} side="left" size="lg" title="Smart Filter" actions={actions}>
      <div className={styles.columns}>
        <div className={styles.dimensions}>
          {dimensions.map(dimension => {
            const marcados = draft[dimension.id]?.length ?? 0;
            return (
              <button
                key={dimension.id}
                type="button"
                className={styles.dimension}
                data-active={dimension.id === active?.id || undefined}
                aria-pressed={dimension.id === active?.id}
                onClick={() => selecionar(dimension)}
              >
                <Icon
                  name={ICONE[dimension.id]}
                  size={16}
                  className={styles.dimensionIcon}
                  aria-hidden="true"
                />
                <span className={styles.dimensionLabel}>{dimension.label}</span>
                {marcados > 0 && (
                  <Badge type="badge-color" color="brand" size="sm">
                    {marcados}
                  </Badge>
                )}
                <Icon
                  name="chevron-right"
                  size={16}
                  className={styles.dimensionChevron}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div className={styles.values}>{painelDeValores}</div>
      </div>
    </Sheet>
  );
}
