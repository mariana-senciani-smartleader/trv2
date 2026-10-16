/**
 * "Resultados com comentários" · das respostas às linhas, e das linhas ao XLSX.
 *
 * A tabela e o export passam pelas MESMAS funções (`filterCommentRows` e
 * `commentReportColumnKeys`) · é o que garante o DoD "o export reflete exatamente
 * os dados e filtros ativos". Se uma saída filtrar diferente da outra, o bug nasce
 * aqui e não em duas telas.
 */
import type {
  CommentRowFilters,
  NpsCommentRow,
  NpsCommentsReport,
} from '../types';
import { formatPulsePeriod, normalizeSearchText, slugForFile } from './format';

export type CommentReportColumnKey = 'pulse' | 'question' | 'score' | 'comment';

/** Cabeçalhos da tabela e do XLSX · um texto só pras duas saídas. */
export const COMMENT_REPORT_COLUMN_LABELS: Record<CommentReportColumnKey, string> = {
  pulse: 'Pulso',
  question: 'Pergunta',
  score: 'Nota',
  comment: 'Comentário',
};

/** A coluna Pulso só existe quando a pesquisa tem pulsos configurados. */
export function reportHasPulses(report: NpsCommentsReport): boolean {
  return report.pulses.length > 0;
}

export function commentReportColumnKeys(withPulse: boolean): CommentReportColumnKey[] {
  return withPulse ? ['pulse', 'question', 'score', 'comment'] : ['question', 'score', 'comment'];
}

/** Comentário só de espaço conta como "não comentou" · a célula fica em branco. */
export function normalizeComment(comment: string | null): string | null {
  const trimmed = comment?.trim() ?? '';
  return trimmed === '' ? null : trimmed;
}

/**
 * Uma linha por resposta a uma pergunta · resposta sem comentário NÃO é omitida.
 *
 * Ordem: pulso mais recente primeiro, depois a ordem das perguntas na pesquisa.
 * Dentro do mesmo pulso e pergunta vale a ordem em que o servidor mandou · o
 * relatório não ordena por nada que ajude a identificar quem respondeu.
 */
export function buildCommentRows(report: NpsCommentsReport): NpsCommentRow[] {
  const questions = new Map(report.questions.map((question) => [question.id, question]));
  const pulses = new Map(report.pulses.map((pulse) => [pulse.id, pulse]));

  const rows = report.answers.flatMap((answer) => {
    const question = questions.get(answer.questionId);
    /* Resposta de pergunta que não está no payload é dado inconsistente · sem o
       título a linha não se explica, então fica fora em vez de sair "Pergunta ?". */
    if (!question) return [];
    const pulse = answer.pulseId ? pulses.get(answer.pulseId) : undefined;
    return [
      {
        row: {
          id: answer.id,
          questionId: question.id,
          questionTitle: question.title,
          pulseLabel: pulse ? formatPulsePeriod(pulse) : null,
          score: answer.score,
          comment: normalizeComment(answer.comment),
        },
        pulseStartsAt: pulse?.startsAt ?? '',
        questionPosition: question.position,
      },
    ];
  });

  /* `sort` é estável · empate preserva a ordem do servidor. ISO compara como texto. */
  rows.sort(
    (a, b) =>
      b.pulseStartsAt.localeCompare(a.pulseStartsAt) || a.questionPosition - b.questionPosition,
  );
  return rows.map((entry) => entry.row);
}

/**
 * Filtro por pergunta (vazio = todas) E busca no texto do comentário.
 * Com busca ativa, linha sem comentário sai · não há texto pra casar.
 */
export function filterCommentRows(rows: NpsCommentRow[], filters: CommentRowFilters): NpsCommentRow[] {
  const questionIds = new Set(filters.questionIds);
  const query = normalizeSearchText(filters.query);
  return rows.filter((row) => {
    if (questionIds.size > 0 && !questionIds.has(row.questionId)) return false;
    if (query === '') return true;
    return row.comment !== null && normalizeSearchText(row.comment).includes(query);
  });
}

export function hasActiveFilters(filters: CommentRowFilters): boolean {
  return filters.questionIds.length > 0 || normalizeSearchText(filters.query) !== '';
}

export type CommentExportCell = string | number | null;

/**
 * Tabela do XLSX · cabeçalho + uma linha por resposta, nas colunas da tela.
 * Nota sai como número (o Excel soma e faz média) e comentário vazio sai como
 * célula vazia de verdade, não string vazia.
 */
export function buildCommentsExportRows(
  rows: NpsCommentRow[],
  withPulse: boolean,
): CommentExportCell[][] {
  const keys = commentReportColumnKeys(withPulse);
  const cell = (row: NpsCommentRow, key: CommentReportColumnKey): CommentExportCell => {
    switch (key) {
      case 'pulse':
        return row.pulseLabel;
      case 'question':
        return row.questionTitle;
      case 'score':
        return row.score;
      case 'comment':
        return row.comment;
    }
  };
  return [
    keys.map((key) => COMMENT_REPORT_COLUMN_LABELS[key]),
    ...rows.map((row) => keys.map((key) => cell(row, key))),
  ];
}

export const COMMENTS_EXPORT_SHEET_NAME = 'Resultados com comentários';

export function commentsExportFileName(surveyName: string): string {
  return `resultados-com-comentarios-${slugForFile(surveyName)}.xlsx`;
}
