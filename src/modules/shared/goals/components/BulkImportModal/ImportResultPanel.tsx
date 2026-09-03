import { useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  EmptyState,
  Icon,
  Pagination,
  SegmentedControl,
  Table,
  type SegmentedOption,
  type TableColumn,
} from '@smartleader/ui';
import type { ImportRowOutcome, ImportSummary } from './types';
import { buildScenarioSummary, type ResultScenario } from './mockImport';
import styles from './ImportResultPanel.module.css';

export interface ImportResultPanelProps {
  summary: ImportSummary;
  /** Cenário selecionado no dropdown "Ver estado" · agora mora no header do
   *  modal (mesma linha do título), então chega por prop. */
  scenario: ResultScenario;
}

/** "21/08/2026 às 14:32" · carimbo exigido pela DoD. */
function formatStamp(iso: string): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(date);
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date);
  return `${day} às ${time}`;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

type ResultTab = 'created' | 'error' | 'duplicate' | 'all';

/** Linha achatada pra tabela · carrega o motivo que vinha do grupo. */
interface ResultRow {
  id: string;
  line: number;
  description: string;
  owner: string;
  detail: string;
  reason: string;
  outcome: ImportRowOutcome;
}

const PAGE_SIZE = 8;

/** Aba inicial pra cada cenário · criadas mostra a lista verde, só existiam abre
 *  em "já existiam", o resto abre em "com erro". */
const DEFAULT_TAB: Record<ResultScenario, ResultTab> = {
  created: 'created',
  existing: 'duplicate',
  mixed: 'error',
};

/**
 * Resultado da importação.
 *
 * Mesmo padrão do modal de carga de indicações (PR #53): `Alert` de conclusão,
 * três cards de contador, `SegmentedControl` filtrando por situação e `Table` do
 * DS com o motivo em `Badge` na última coluna.
 *
 * Duas adaptações ao contexto de Metas:
 *
 * 1. Terceira aba pra "já existiam". Não é erro · erro pede correção da planilha
 *    e "já existe" normalmente não pede nada, então fica em aba e contador
 *    próprios, com badge neutra em vez de vermelha.
 * 2. `Pagination` no rodapé do card. A carga de metas não tem teto de linhas, e
 *    uma causa só (peso de um responsável fora de 100%) invalida todas as metas
 *    dele · o cenário "nada criado" produz 193 linhas. A tabela precisa paginar
 *    pra continuar legível, e é a resposta do DS pra isso (mesma combinação
 *    Table + Pagination usada na AvaliacoesView do #53).
 */
export function ImportResultPanel({ summary, scenario }: ImportResultPanelProps) {
  const seq = useMemo(() => Number(summary.importId.replace(/\D/g, '')) || 1, [summary.importId]);
  const view = useMemo(() => buildScenarioSummary(scenario, seq), [scenario, seq]);

  const { created, failed, duplicated, totalRows, finishedAt, groups } = view;

  const [tab, setTab] = useState<ResultTab>(() => DEFAULT_TAB[scenario]);
  const [page, setPage] = useState(1);

  /* Ao trocar de cenário (dropdown no header do modal), reseta aba e página ·
     padrão de "ajustar estado quando a prop muda" no render, não em effect
     (invariante #10). */
  const [lastScenario, setLastScenario] = useState(scenario);
  if (scenario !== lastScenario) {
    setLastScenario(scenario);
    setTab(DEFAULT_TAB[scenario]);
    setPage(1);
  }

  /* Achata os grupos em linhas · o agrupamento por motivo vira a coluna "Motivo",
     e a ordem por linha da planilha mantém as linhas de uma mesma causa juntas
     (os pesos de um responsável são contíguos no arquivo). */
  const allRows = useMemo<ResultRow[]>(
    () =>
      groups
        .flatMap((group) =>
          group.rows.map((row) => ({
            id: `${group.id}-${row.line}`,
            line: row.line,
            description: row.description ?? '-',
            owner: row.owner ?? '-',
            detail: row.detail,
            reason: group.reason,
            outcome: group.outcome,
          })),
        )
        .sort((a, b) => a.line - b.line),
    [groups],
  );

  const createdInTable = allRows.filter((r) => r.outcome === 'created').length;

  const rows = useMemo(
    () => (tab === 'all' ? allRows : allRows.filter((r) => r.outcome === tab)),
    [allRows, tab],
  );

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const nothingCreated = created === 0;
  const everythingCreated = failed === 0 && duplicated === 0;

  const countsSentence =
    `${created} ${plural(created, 'meta criada', 'metas criadas')}, ` +
    `${failed} ${plural(failed, 'linha com erro', 'linhas com erro')} e ` +
    `${duplicated} ${plural(duplicated, 'linha que já existia', 'linhas que já existiam')}, ` +
    `de ${totalRows} ${plural(totalRows, 'linha lida', 'linhas lidas')} do arquivo.`;

  /* Abas dinâmicas · "Criadas" só aparece quando a tabela lista as criadas
     (cenário tudo criado). "Todas" soma o que está na tabela. */
  const tabOptions: SegmentedOption<ResultTab>[] = [
    ...(createdInTable > 0
      ? [{ value: 'created' as const, label: `Criadas (${createdInTable})` }]
      : []),
    { value: 'error', label: `Com erro (${failed})` },
    { value: 'duplicate', label: `Já existiam (${duplicated})` },
    { value: 'all', label: `Todas (${allRows.length})` },
  ];

  const columns: TableColumn<ResultRow>[] = [
    {
      key: 'line',
      header: 'Linha',
      width: 80,
      align: 'right',
      render: (row) => <span className={styles.mono}>{row.line}</span>,
    },
    {
      key: 'goal',
      header: 'Meta',
      width: 320,
      /* Descrição em cima, detalhe da linha embaixo · mesma célula de duas
         alturas do "Nome / cargo" da carga de indicações. */
      render: (row) => (
        <div className={styles.stackCell}>
          <span className={styles.primaryText} title={row.description}>
            {row.description}
          </span>
          <span className={styles.secondaryText} title={row.detail}>
            {row.detail}
          </span>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Responsável',
      width: 180,
      render: (row) => <span className={styles.cellText}>{row.owner}</span>,
    },
    {
      key: 'reason',
      header: 'Motivo',
      width: 300,
      /* Motivo dentro da própria badge, sem texto solto fora dela. Vermelha pra
         erro; cinza pra "já existe", que não é erro. A palavra do motivo é o que
         comunica a situação · a cor é reforço (WCAG 1.4.1). */
      /* `size="md"` (padding lateral 10px) em vez de sm (6px) · dá respiro ao
         ícone, que no sm fica colado na borda do pill. Muda só a prop do DS,
         sem override de CSS do pacote (invariante #12). */
      render: (row) => {
        if (row.outcome === 'created') {
          return (
            <Badge size="md" color="success" icon="icon-leading" iconLeading={<Icon name="check" size={12} />}>
              {row.reason}
            </Badge>
          );
        }
        if (row.outcome === 'error') {
          return (
            <Badge size="md" color="error" icon="icon-leading" iconLeading={<Icon name="x" size={12} />}>
              {row.reason}
            </Badge>
          );
        }
        return (
          <Badge size="md" color="gray" icon="icon-leading" iconLeading={<Icon name="equal" size={12} />}>
            {row.reason}
          </Badge>
        );
      },
    },
  ];

  const emptyTitle =
    tab === 'created'
      ? 'Nenhuma meta criada'
      : tab === 'error'
        ? 'Nenhuma linha com erro'
        : tab === 'duplicate'
          ? 'Nenhuma meta já existia na lista'
          : 'Nenhuma linha para detalhar';

  const fromResult = rows.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const toResult = Math.min(currentPage * PAGE_SIZE, rows.length);

  return (
    <div className={styles.wrapper}>
      {/* Alerta por estado · tudo criado (verde), nada criado (vermelho) e o
          meio-termo (laranja): parte criou, parte não. */}
      {everythingCreated && (
        <Alert
          color="success"
          icon={<Icon name="check-circle" size={20} />}
          title="Processamento concluído"
        />
      )}
      {nothingCreated && (
        <Alert
          color="error"
          icon={<Icon name="alert-circle" size={20} />}
          title="Nenhuma meta foi criada"
        />
      )}
      {!everythingCreated && !nothingCreated && (
        /* Misto · não é erro nem sucesso · laranja (warning). */
        <Alert
          color="warning"
          icon={<Icon name="alert-triangle" size={20} />}
          title="Processamento incompleto"
        />
      )}

      {/* `group` e não `status`: o Alert acima já é região live · dois live
          regions falariam por cima um do outro. */}
      <div
        className={styles.summary}
        role="group"
        aria-label={`Importação concluída em ${formatStamp(finishedAt)}. ${countsSentence}`}
      >
        <div className={styles.card}>
          <span className={`${styles.cardIcon} ${styles.iconCreated}`} aria-hidden="true">
            <Icon name="check-circle" size={20} />
          </span>
          <div className={styles.cardText}>
            <span className={styles.cardValue}>{created}</span>
            <span className={styles.cardLabel}>{plural(created, 'criada', 'criadas')}</span>
          </div>
        </div>

        <div className={styles.card}>
          <span className={`${styles.cardIcon} ${styles.iconFailed}`} aria-hidden="true">
            <Icon name="alert-circle" size={20} />
          </span>
          <div className={styles.cardText}>
            <span className={styles.cardValue}>{failed}</span>
            <span className={styles.cardLabel}>com erro</span>
          </div>
        </div>

        {/* Neutro de propósito · não é erro. */}
        <div className={styles.card}>
          <span className={`${styles.cardIcon} ${styles.iconDuplicated}`} aria-hidden="true">
            <Icon name="equal" size={20} />
          </span>
          <div className={styles.cardText}>
            <span className={styles.cardValue}>{duplicated}</span>
            <span className={styles.cardLabel}>
              {plural(duplicated, 'já existia', 'já existiam')}
            </span>
          </div>
        </div>
      </div>

      <p className={styles.stamp}>
        Importado em {formatStamp(finishedAt)} · {totalRows}{' '}
        {plural(totalRows, 'linha lida do arquivo', 'linhas lidas do arquivo')}
      </p>

      {allRows.length > 0 && (
        <div className={styles.tableSection}>
          <SegmentedControl
            options={tabOptions}
            value={tab}
            onChange={(value) => {
              setTab(value);
              setPage(1);
            }}
            ariaLabel="Filtrar linhas por situação"
          />

          {tab === 'duplicate' && (
            <p className={styles.tabHint}>
              Não é erro: essas metas já existem na lista de destino, então a importação não criou
              duplicadas. Nenhuma ação é necessária.
            </p>
          )}

          <Table
            columns={columns}
            data={visible}
            rowKey="id"
            size="sm"
            dividers="line"
            empty={
              <EmptyState
                icon={<Icon name={tab === 'error' ? 'check-circle' : 'file-05'} size={24} />}
                title={emptyTitle}
                subtitle="Nenhuma linha nesta visão."
              />
            }
            pagination={
              totalPages > 1 ? (
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  variant="aligned-right"
                  resultsLabel={`Resultados: ${fromResult}-${toResult} de ${rows.length}`}
                />
              ) : undefined
            }
          />
        </div>
      )}
    </div>
  );
}
