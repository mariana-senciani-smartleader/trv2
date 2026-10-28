/**
 * Contratos da importação de metas em massa.
 *
 * NADA aqui existe no backend ainda · são os tipos que o front assume. A lista
 * do que precisa ser combinado está no fim de `mockImport.ts`.
 *
 * Decisão de fronteira: quem valida linha é o backend. O front só checa
 * extensão (e tamanho, quando o limite for definido) · ver `ALLOWED_EXTENSIONS`.
 */

/** Extensões que o template aceita · a aba "Metas" do .xlsx tem dropdowns que o
 *  .csv não carrega, mas o backend aceita os dois formatos. */
export const ALLOWED_EXTENSIONS = ['.xlsx', '.csv'] as const;

/** Situação de uma linha, do ponto de vista do backend.
 *  `duplicate` NÃO é erro · a linha foi ignorada de propósito. */
export type ImportRowOutcome = 'created' | 'error' | 'duplicate';

/** Situação que rende detalhamento · `created` não gera grupo. */
export type ImportIssueOutcome = Exclude<ImportRowOutcome, 'created'>;

export interface ImportIssueRow {
  /** Linha na planilha. No template v2 o header está na linha 2, então a
   *  primeira linha de dados é a 3. */
  line: number;
  /** Coluna "Descrição da meta" (I), quando o backend conseguiu ler. */
  description?: string;
  /** Coluna "Responsável" (E) · coluna própria na tabela do resultado. */
  owner?: string;
  /** Mensagem específica desta linha, dentro do motivo do grupo. */
  detail: string;
}

/**
 * Linhas agrupadas por motivo. Existe porque uma causa só invalida dezenas de
 * linhas (soma dos pesos de um responsável ≠ 100% derruba todas as metas dele)
 * e lista plana fica ilegível.
 *
 * `outcome` aceita `created` também · no cenário "tudo criado" a tabela lista as
 * linhas que subiram, com badge verde (motivo "sem erro").
 */
export interface ImportIssueGroup {
  id: string;
  outcome: ImportRowOutcome;
  /** Motivo agrupador · vira o cabeçalho do grupo. */
  reason: string;
  /** Contexto curto no cabeçalho (ex. responsáveis afetados). */
  context?: string;
  rows: ImportIssueRow[];
}

/** Resultado de uma importação concluída (mesmo que parcialmente). */
export interface ImportSummary {
  created: number;
  failed: number;
  duplicated: number;
  /** Total de linhas de dados lidas do arquivo. */
  totalRows: number;
  /** ISO 8601 · carimbo de conclusão. */
  finishedAt: string;
  /** Registro de importação persistido. Alimenta a Fase 2 (filtro
   *  "Metas Importadas" no Smart Filter) · cada meta criada carrega esse id. */
  importId: string;
  groups: ImportIssueGroup[];
}

/**
 * Falha de envio ou processamento · categoricamente diferente de erro por linha.
 * - `unreadable-file`: formato não aceito ou arquivo ilegível. Nada foi lido.
 * - `interrupted`: caiu no meio. O que entrou permanece.
 */
export type ImportFailureKind = 'unreadable-file' | 'interrupted';

export interface ImportFailure {
  kind: ImportFailureKind;
  /** Nome do arquivo recusado · só em `unreadable-file`. */
  fileName?: string;
  /** Metas criadas antes da queda · só em `interrupted`.
   *  `undefined` = o backend não sabe informar, e o texto vira qualitativo. */
  createdBeforeStop?: number;
}

/** Progresso por linha. `null` quando o backend não expõe · a barra vira
 *  indeterminada. */
export interface ImportProgress {
  processed: number;
  total: number;
}

/** Lista de destino · a importação grava na lista de onde o modal foi aberto. */
export interface GoalListTarget {
  id: string;
  /** Nome da lista (ex. "Metas 2026"). */
  name: string;
  /** Unidade/contexto (ex. "Hotel Atlântica Barra"). */
  scope: string;
}
