import { TEMPLATE_FILENAME, TEMPLATE_PATH } from './mockImport';
import type { ImportSummary } from './types';

/** Downloads da carga em massa · planilha modelo e relatório de erros. Ficam
 *  fora dos componentes porque Importação e Relatórios oferecem os dois. */

function clickAnchor(href: string, filename: string) {
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/** Arquivo estático em public/ · âncora simples, sem Blob. */
export function downloadTemplate() {
  clickAnchor(TEMPLATE_PATH, TEMPLATE_FILENAME);
}

/** Relatório .csv com TODAS as linhas problemáticas, erro e "já existe" juntos,
 *  mas com a situação numa coluna própria pra não misturar os dois na leitura.
 *  Separador `;` e BOM porque o Excel pt-BR abre assim sem pedir importação. */
function buildReportCsv(summary: ImportSummary): string {
  const headers = ['linha', 'situacao', 'motivo', 'descricao', 'detalhe'];
  const rows = summary.groups
    .filter((group) => group.outcome !== 'created')
    .flatMap((group) =>
      group.rows.map((row) => ({
        line: row.line,
        situation: group.outcome === 'error' ? 'erro' : 'ja existe',
        reason: group.reason,
        description: row.description ?? '',
        detail: row.detail,
      })),
    )
    .sort((a, b) => a.line - b.line);

  const escape = (value: string) => value.replace(/;/g, ',').replace(/[\r\n]+/g, ' ');
  const lines = [
    headers.join(';'),
    ...rows.map((r) =>
      [r.line, r.situation, escape(r.reason), escape(r.description), escape(r.detail)].join(';'),
    ),
  ];
  /* `\ufeff` escapado, não o caractere literal · BOM invisível no fonte vira
     bug fantasma e o lint reclama de whitespace irregular. */
  return `\ufeff${lines.join('\r\n')}\r\n`;
}

export function downloadErrorReport(summary: ImportSummary) {
  const blob = new Blob([buildReportCsv(summary)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  clickAnchor(url, `relatorio-importacao-metas-${summary.importId}.csv`);
  URL.revokeObjectURL(url);
}

export const hasIssues = (summary: ImportSummary) => summary.failed > 0 || summary.duplicated > 0;
