import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  EmptyState,
  Icon,
  Input,
  MultiSelect,
  Pagination,
  Table,
  type TableColumn,
} from '@smartleader/ui';
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import { useProfile } from '../../../../hooks/useProfile';
import { getNpsCommentsReport } from '../data/nps-comments';
import { recordReportEvent } from '../data/telemetry';
import { downloadXlsx } from '../lib/xlsx';
import {
  COMMENT_REPORT_COLUMN_LABELS,
  COMMENTS_EXPORT_SHEET_NAME,
  COMMENTS_REPORT_EVENTS,
  buildCommentRows,
  buildCommentsExportRows,
  commentReportColumnKeys,
  commentsExportFileName,
  filterCommentRows,
  hasActiveFilters,
  reportHasPulses,
  type CommentReportColumnKey,
} from '../rules';
import type {
  CommentsReportDenial,
  NpsCommentRow,
  NpsCommentsReport as NpsCommentsReportData,
  SurveySummary,
} from '../types';
import styles from './NpsCommentsReport.module.css';

const PAGE_SIZE = 20;
const QUESTIONS_FILTER_ID = 'enps-comments-questions';

/* Larguras das colunas curtas · Pergunta e Comentário quebram linha, e o
   Comentário fica com o que sobrar. Número à direita, como nos relatórios do
   Smartleader atual. */
const COLUMNS: Record<CommentReportColumnKey, TableColumn<NpsCommentRow>> = {
  pulse: {
    key: 'pulse',
    header: COMMENT_REPORT_COLUMN_LABELS.pulse,
    width: 190,
    render: (row) => row.pulseLabel,
  },
  question: {
    key: 'question',
    header: COMMENT_REPORT_COLUMN_LABELS.question,
    width: 320,
    wrap: true,
    /* A pergunta se repete em toda linha · corta em 2 linhas pra não engolir o
       comentário, com o texto inteiro no `title` (o DOM mantém o texto todo). */
    render: (row) => (
      <span className={styles.questionCell} title={row.questionTitle}>
        {row.questionTitle}
      </span>
    ),
  },
  score: {
    key: 'score',
    header: COMMENT_REPORT_COLUMN_LABELS.score,
    width: 88,
    align: 'right',
    render: (row) => <span className={styles.score}>{row.score}</span>,
  },
  comment: {
    key: 'comment',
    header: COMMENT_REPORT_COLUMN_LABELS.comment,
    wrap: true,
    /* Sem comentário = célula em branco · a linha continua (DoD). */
    render: (row) => <span className={styles.commentCell}>{row.comment ?? ''}</span>,
  },
};

function denialCopy(reason: CommentsReportDenial, survey: SurveySummary): { title: string; subtitle: string } {
  switch (reason) {
    case 'profile':
      return {
        title: 'Relatório indisponível para o seu perfil',
        subtitle: 'Resultados com comentários fica disponível para administradores e gestores.',
      };
    case 'team-visibility-not-released':
      return {
        title: 'Resultados da equipe ainda não liberados',
        subtitle: 'O administrador ainda não liberou a visibilidade dos resultados da sua equipe nesta pesquisa.',
      };
    case 'below-min-respondents':
      return {
        title: 'Sua equipe ainda não atingiu o mínimo de respondentes',
        subtitle: `Para proteger o anonimato, o relatório aparece quando sua equipe tiver pelo menos ${survey.minRespondents} respondentes.`,
      };
  }
}

function ReportTable({ report, profile }: { report: NpsCommentsReportData; profile: ProfileRole }) {
  const surveyId = report.survey.id;
  const withPulse = reportHasPulses(report);
  const rows = useMemo(() => buildCommentRows(report), [report]);
  const [questionIds, setQuestionIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filters = useMemo(() => ({ questionIds, query }), [questionIds, query]);
  const filtered = useMemo(() => filterCommentRows(rows, filters), [rows, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(firstIndex, firstIndex + PAGE_SIZE);

  const columns = useMemo(
    () => commentReportColumnKeys(withPulse).map((key) => COLUMNS[key]),
    [withPulse],
  );
  const questionOptions = useMemo(
    () =>
      [...report.questions]
        .sort((a, b) => a.position - b.position)
        .map((question) => ({ value: question.id, label: question.title })),
    [report.questions],
  );

  /* Acesso ao relatório (DoD · telemetria). Só monta com acesso concedido. */
  useEffect(() => {
    recordReportEvent({ name: COMMENTS_REPORT_EVENTS.viewed, surveyId, profile });
  }, [surveyId, profile]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };
  const changeQuestions = (values: string[]) => {
    setQuestionIds(values);
    setPage(1);
  };
  const clearFilters = () => {
    setQuery('');
    setQuestionIds([]);
    setPage(1);
  };

  /* Exporta o recorte filtrado inteiro, não só a página · mesmas linhas e
     colunas da tabela (DoD). */
  const exportXlsx = () => {
    downloadXlsx(commentsExportFileName(report.survey.name), [
      { name: COMMENTS_EXPORT_SHEET_NAME, rows: buildCommentsExportRows(filtered, withPulse) },
    ]);
    recordReportEvent({
      name: COMMENTS_REPORT_EVENTS.exported,
      surveyId,
      profile,
      rowCount: filtered.length,
      questionFilterCount: questionIds.length,
      hasSearch: query.trim() !== '',
    });
  };

  return (
    <Table<NpsCommentRow>
      header={
        <div className={styles.header}>
          <span className={styles.headerIcon} aria-hidden="true">
            <Icon name="layout-alt-01" variant="duo" size={20} />
          </span>
          <h3 className={styles.title}>Resultados com comentários</h3>
          <div className={styles.actions}>
            <div className={styles.questionFilter}>
              {/* O print não mostra rótulo · o nome acessível vem deste label oculto,
                  ligado ao campo de busca interno do MultiSelect pelo `id`. */}
              <label htmlFor={QUESTIONS_FILTER_ID} className={styles.srOnly}>
                Filtrar por pergunta
              </label>
              <MultiSelect
                id={QUESTIONS_FILTER_ID}
                placeholder="Todas as perguntas"
                options={questionOptions}
                value={questionIds}
                onChange={changeQuestions}
                chipOverflow="inline"
                selectAll
              />
            </div>
            <div className={styles.search}>
              <Input
                id="enps-comments-search"
                aria-label="Buscar nos comentários"
                placeholder="Buscar comentário"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                iconLeading={<Icon name="search-md" size={20} />}
              />
            </div>
            <Button
              variant="secondary"
              size="md"
              iconLeading={<Icon name="download-01" size={20} />}
              onClick={exportXlsx}
              disabled={filtered.length === 0}
            >
              Baixar relatório
            </Button>
          </div>
        </div>
      }
      columns={columns}
      data={pageRows}
      rowKey="id"
      size="sm"
      pagination={
        filtered.length > 0 ? (
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
        ) : undefined
      }
      empty={
        hasActiveFilters(filters) ? (
          <EmptyState
            icon={<Icon name="file-search-02" size={24} />}
            title="Nenhuma resposta encontrada"
            subtitle="Ajuste a busca ou limpe os filtros para ver todas as respostas."
            action={{ label: 'Limpar filtros', onClick: clearFilters }}
          />
        ) : (
          <EmptyState
            icon={<Icon name="message-text-square-02" size={24} />}
            title="Nenhuma resposta ainda"
            subtitle="As notas e os comentários aparecem aqui assim que os colaboradores responderem."
          />
        )
      }
    />
  );
}

/**
 * "Resultados com comentários" · abre dentro da aba Relatórios (o painel e o
 * "Voltar" são do `ReportsPanel`). O card é o `Table` do DS: cabeçalho com os
 * controles no slot `header` e a `Pagination` do DS no slot `pagination`.
 */
export function NpsCommentsReport({ surveyId }: { surveyId: string }) {
  const { currentProfile } = useProfile();
  const result = useMemo(
    () => getNpsCommentsReport(surveyId, currentProfile),
    [surveyId, currentProfile],
  );

  if (result.status === 'not-found') {
    return (
      <EmptyState
        icon={<Icon name="file-search-02" size={24} />}
        title="Pesquisa não encontrada"
        subtitle="Confira o endereço ou volte para a lista de pesquisas."
      />
    );
  }
  /* A tela já esconde a aba de quem não pode (cenários 3 e 8) · isto é a recusa
     do "servidor" chegando na tela, pra URL direta. */
  if (result.status === 'denied') {
    const copy = denialCopy(result.reason, result.survey);
    return <EmptyState icon={<Icon name="lock-01" size={24} />} title={copy.title} subtitle={copy.subtitle} />;
  }
  /* `key` zera filtros e página ao trocar de pesquisa ou de perfil. */
  return (
    <ReportTable
      key={`${result.report.survey.id}:${currentProfile}`}
      report={result.report}
      profile={currentProfile}
    />
  );
}
