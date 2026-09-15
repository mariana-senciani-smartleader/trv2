import { useMemo, useState } from 'react';
import { Button, Checkbox, Input, SmartFilter } from '@smartleader/ui';
import { ArrowLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import type { KeyResult } from '../types';
import {
  availableDimensions,
  computeDimensionCounts,
  countMarkedDimensions,
  countMarkedValues,
  valuesOfDimension,
  type OkrFilterContext,
  type OkrFilterDimensionId,
  type OkrScopeFilter,
} from '../logic/smartFilter';
import styles from '../styles/smartFilter.module.css';

interface OkrSmartFilterPanelProps {
  /** O recorte APLICADO · o que a tela está usando agora. */
  value: OkrScopeFilter;
  onChange: (next: OkrScopeFilter) => void;
  onClear: () => void;
  /** Universo que o filtro recorta · dele saem as contagens por valor. */
  krs: KeyResult[];
  ctx: OkrFilterContext;
  /** Quantos KRs o recorte aplicado alcança hoje · calculado na tela, não aqui. */
  reach: number;
  /** Fecha o painel · o Aplicar e o Limpar encerram a interação. */
  onClose: () => void;
}

/**
 * Filtro Smart do módulo de OKR.
 *
 * **Container do DS, interação do Metas V2.** A casca (`SmartFilter` do
 * `@smartleader/ui`) traz cabeçalho, corpo e rodapé já tokenizados; a navegação em
 * DOIS NÍVEIS é a mesma do Smart Filter da Distribuição
 * (`admin/goals/components/distribution/SmartFilter.tsx`), e é ela que faz onze
 * dimensões caberem num painel.
 *
 * Por que dois níveis e não as `SmartFilterSection` colapsáveis que o DS oferece: as
 * onze listas de valores somam centenas de linhas, e mesmo colapsadas o painel teria
 * que rolar para responder "o que está filtrado". Entrar numa dimensão por vez é o que
 * mantém a resposta visível · a contagem viaja com a dimensão na lista de fora.
 *
 * **Aplicar é explícito.** Marcar cinco times com a tela recalculando a cada clique
 * mostraria quatro recortes que ninguém pediu. O rascunho vive aqui dentro até o
 * Aplicar.
 */
export default function OkrSmartFilterPanel({
  value,
  onChange,
  onClear,
  krs,
  ctx,
  reach,
  onClose,
}: OkrSmartFilterPanelProps) {
  /* Rascunho separado do aplicado · é o que permite Aplicar ser um ato. */
  const [draft, setDraft] = useState<OkrScopeFilter>(value);
  const [open, setOpen] = useState<OkrFilterDimensionId | null>(null);
  const [search, setSearch] = useState('');

  const dimensions = useMemo(() => availableDimensions(ctx), [ctx]);
  const counts = useMemo(() => computeDimensionCounts(krs, ctx), [krs, ctx]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(value);

  /* `?? null` e não `find` cru · o `find` devolve `undefined` e o TypeScript cobraria
     a checagem em cada uso dentro do nível 2. */
  const openDimension = open === null ? null : (dimensions.find(d => d.id === open) ?? null);

  const visibleValues = useMemo(() => {
    if (open === null) return [];
    const term = search.trim().toLowerCase();
    return valuesOfDimension(open, ctx).filter(
      v => term === '' || v.toLowerCase().includes(term),
    );
  }, [open, search, ctx]);

  const markedIn = (dimension: OkrFilterDimensionId) => draft[dimension] ?? [];

  const toggleValue = (dimension: OkrFilterDimensionId, item: string) => {
    const current = markedIn(dimension);
    const next = current.includes(item)
      ? current.filter(v => v !== item)
      : [...current, item];
    setDraft({ ...draft, [dimension]: next });
  };

  const allVisibleMarked =
    open !== null && visibleValues.length > 0 && visibleValues.every(v => markedIn(open).includes(v));

  const toggleAllVisible = () => {
    if (open === null) return;
    const current = markedIn(open);
    const next = allVisibleMarked
      ? current.filter(v => !visibleValues.includes(v))
      : [...new Set([...current, ...visibleValues])];
    setDraft({ ...draft, [open]: next });
  };

  const clear = () => {
    setDraft({});
    onClear();
    onClose();
  };

  const markedDimensions = countMarkedDimensions(value);
  const markedValues = countMarkedValues(value);

  return (
    <SmartFilter
      className={styles.panel}
      title="Filtro Smart"
      description={openDimension ? openDimension.label : 'Recorte o ciclo por dimensão'}
      footer={
        <div className={styles.footer}>
          {/* O recorte em número, colado nos botões · é o que o Limpar desfaz, e saber
              disso antes de clicar é o ponto. Sem filtro nenhum a frase diz "sem
              filtro", não "0 filtros": vazio aqui significa o ciclo inteiro. */}
          <p className={styles.summary}>
            <strong className={styles.summaryNumber}>{reach}</strong>{' '}
            {reach === 1 ? 'KR' : 'KRs'} no recorte ·{' '}
            {markedDimensions === 0
              ? 'sem filtro'
              : `${markedValues} ${markedValues === 1 ? 'valor' : 'valores'} em ${markedDimensions} ${markedDimensions === 1 ? 'filtro' : 'filtros'}`}
          </p>

          <div className={styles.footerActions}>
            <Button
              variant="secondary"
              size="md"
              iconLeading={<RotateCcw size={15} aria-hidden="true" />}
              onClick={clear}
            >
              Limpar filtro
            </Button>
            {/* O Aplicar só existe dentro de uma dimensão · na lista de fora não há
                rascunho pendente, e um botão aceso sem nada para aplicar convida ao
                clique que não faz nada. */}
            {openDimension !== null && (
              <Button
                variant="primary"
                size="md"
                disabled={!dirty}
                onClick={() => {
                  onChange(draft);
                  setOpen(null);
                }}
              >
                Aplicar filtro
              </Button>
            )}
          </div>
        </div>
      }
    >
      {openDimension === null ? (
        <ul className={styles.dimensions}>
          {dimensions.map(dimension => {
            const marked = markedIn(dimension.id).length;
            return (
              <li key={dimension.id}>
                <button
                  type="button"
                  className={styles.dimension}
                  onClick={() => {
                    setOpen(dimension.id);
                    setSearch('');
                  }}
                >
                  <span className={styles.dimensionLabel}>{dimension.label}</span>
                  {/* A contagem viaja com a dimensão · é o que responde "o que está
                      filtrado" sem precisar entrar em cada uma. */}
                  {marked > 0 && <span className={styles.count}>{marked}</span>}
                  <ChevronRight size={16} className={styles.chevron} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={styles.level2}>
          <button type="button" className={styles.back} onClick={() => setOpen(null)}>
            <ArrowLeft size={15} aria-hidden="true" />
            Volta para lista
          </button>

          <Input
            id={`okr-smart-filter-${openDimension.id}`}
            placeholder={`Buscar ${openDimension.searchLabel}`}
            iconLeading={<Search size={16} aria-hidden="true" />}
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          <div className={styles.list}>
            {visibleValues.length === 0 ? (
              <p className={styles.empty}>Nada encontrado nesta busca.</p>
            ) : (
              <>
                {/* "Selecionar todos" age no que a busca deixou à vista, não na
                    dimensão inteira · com um termo digitado, marcar tudo o que está
                    escondido seria marcar o que ninguém viu. */}
                <label className={styles.selectAll}>
                  <Checkbox
                    size="sm"
                    checked={allVisibleMarked}
                    aria-label={`Selecionar todos em ${openDimension.label}`}
                    onChange={toggleAllVisible}
                  />
                  <span className={styles.selectAllLabel}>Selecionar todos</span>
                </label>

                {visibleValues.map(item => {
                  const reachOf = counts.get(`${openDimension.id}|${item}`) ?? 0;
                  return (
                    <label key={item} className={styles.item}>
                      <Checkbox
                        size="sm"
                        checked={markedIn(openDimension.id).includes(item)}
                        aria-label={item}
                        onChange={() => toggleValue(openDimension.id, item)}
                      />
                      <span className={styles.itemLabel}>{item}</span>
                      {/* Zero aparece · valor sem KR nenhum é informação, e esconder
                          faria a lista mudar de tamanho conforme o recorte. */}
                      <span className={reachOf === 0 ? styles.reachEmpty : styles.reach}>
                        {reachOf}
                      </span>
                    </label>
                  );
                })}
              </>
            )}
          </div>
        </div>
      )}
    </SmartFilter>
  );
}
