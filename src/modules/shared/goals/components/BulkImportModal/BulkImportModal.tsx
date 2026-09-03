import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  DropdownMenu,
  Icon,
  Modal,
  ProgressBar,
  Select,
  Tooltip,
  type DropdownMenuItem,
} from '@smartleader/ui';
import { ImportFileField } from './ImportFileField';
import { ImportResultPanel } from './ImportResultPanel';
import { useBulkImport, type ImportStatus } from './useBulkImport';
import {
  RESULT_SCENARIO_OPTIONS,
  TEMPLATE_FILENAME,
  TEMPLATE_PATH,
  scenarioOf,
  type ResultScenario,
} from './mockImport';
import { ALLOWED_EXTENSIONS, type ImportFailure, type ImportSummary } from './types';
import styles from './BulkImportModal.module.css';

/* Regras de preenchimento da planilha modelo · texto do tooltip acessível pela
   interrogação ao lado do rótulo "Planilha modelo". O Tooltip do DS só aceita
   string, então cada regra vira uma linha (sem negrito). */
const TEMPLATE_RULE_MAIN =
  'A soma dos pesos de cada responsável precisa dar 100% considerando somente este arquivo. Para complementar as metas de alguém que já tem metas no sistema, inclua todas as metas dessa pessoa na planilha.';
const TEMPLATE_RULE_SUPPORT =
  'Metas com ID_PAI precisam ter a meta pai neste mesmo arquivo · as colunas ID e ID_PAI são referências internas da planilha.';

const FORMATS_LABEL = ALLOWED_EXTENSIONS.join(' e ');

/** Largura por estado · o resultado precisa de espaço pros grupos, o resto não. */
const MAX_WIDTH: Record<ImportStatus, number> = {
  idle: 560,
  ready: 560,
  processing: 480,
  result: 1200,
  failure: 440,
};

/**
 * Seletor de referência (handoff) · força cada estado de falha no modal central,
 * sem provocar a falha no fluxo. Fica num dropdown flutuante no canto superior
 * direito, FORA do modal · é uma ferramenta pro dev/PO conferir o layout de cada
 * falha, não faz parte da experiência do usuário final.
 *
 * "Subiu incompleto" saiu de propósito: uma carga que sobe parte das linhas já é
 * coberta pelo resultado da importação (contadores + linhas com erro no modal
 * principal), então só sobram as duas falhas de verdade · parada no meio e
 * arquivo ilegível.
 */
const FAILURE_REF_OPTIONS: ReadonlyArray<{
  id: string;
  label: string;
  failure: ImportFailure;
}> = [
  { id: 'interrupted', label: 'Foi interrompido', failure: { kind: 'interrupted', createdBeforeStop: 87 } },
  {
    id: 'unreadable',
    label: 'Não foi possível ler o arquivo',
    failure: { kind: 'unreadable-file', fileName: 'metas.pdf' },
  },
];

/** Dispara download de um conteúdo texto no cliente.
 *  Mesma mecânica do modal de carga de indicações (PR #53) · duplicada porque
 *  aquele componente vive em outra branch e não dá pra compartilhar sem mexer
 *  nele. Ao mergear, vale extrair pra um util comum. */
function downloadText(filename: string, content: string, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Relatório .csv com TODAS as linhas problemáticas, erro e "já existe" juntos,
 *  mas com a situação numa coluna própria pra não misturar os dois na leitura.
 *  Separador `;` e BOM porque o Excel pt-BR abre assim sem pedir importação. */
function buildReportCsv(summary: ImportSummary): string {
  const headers = ['linha', 'situacao', 'motivo', 'descricao', 'detalhe'];
  const rows = summary.groups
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

/** "02/09/2026 · 15:42" · identificador legível do lote de importação. */
function formatDateTime(d: Date): string {
  const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(d);
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(d);
  return `${day} · ${time}`;
}

export interface BulkImportModalProps {
  open: boolean;
  onClose: () => void;
  /** Chamado quando uma importação conclui com metas criadas · o pai adiciona
   *  os cards na lista. Dispara uma vez por importação. `importStamp` é o
   *  identificador (data e hora) do lote, carimbado em cada meta criada. */
  onImported?: (summary: ImportSummary, importStamp: string) => void;
}

/**
 * Modal "Inserir metas em massa".
 *
 * Layout herdado do modal de carga de indicações do PR #53: mesma moldura do
 * `Modal` do DS com título e largura por etapa, corpo trocado por estado, rodapé
 * custom via `actions`, e a camada de upload em cima do `FileUpload`.
 *
 * O que é próprio desta feature: os cinco estados, o agrupamento do resultado
 * por motivo, a separação entre "já existe" e erro, e a falha de
 * envio/processamento como estado distinto do erro por linha.
 */
export function BulkImportModal({ open, onClose, onImported }: BulkImportModalProps) {
  const {
    status,
    files,
    progress,
    summary,
    failure,
    determinate,
    canStart,
    selectFiles,
    clearFile,
    start,
    sendAnother,
    showFailure,
    dismissFailure,
    reset,
  } = useBulkImport();

  /* Foco entra no modal ao abrir e reancora quando o estado troca · sem isso o
     foco cai no body quando o botão que estava focado desaparece (ex. "Importar
     metas" durante o processamento), e a armadilha de foco do DS perde a
     referência.
     O adiamento não é decorativo: quem abre o modal é um item do DropdownMenu,
     e o gerenciador de foco do menu devolve o foco ao botão "Gerenciar" quando
     desmonta · isso acontece DEPOIS deste efeito e roubaria o foco de volta.
     Adiar uma tarefa coloca o foco no modal por último.
     `setTimeout` e não `requestAnimationFrame`: rAF não dispara em aba/painel
     oculto, e o foco inicial do diálogo não pode depender de a aba estar
     visível (nem de conseguir ser testado só quando está). */
  const bodyRef = useRef<HTMLDivElement>(null);
  /* No modal de alerta de falha (empilhado por cima) não há corpo focável · o
     foco vai pro primeiro botão das ações dele, senão cai no modal de baixo. */
  const alertActionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      const target =
        status === 'failure'
          ? alertActionsRef.current?.querySelector('button')
          : bodyRef.current;
      target?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [open, status]);

  /* Identificador do lote · data e hora do arquivo escolhido, congeladas até o
     próximo arquivo. Atualizado no handler de seleção (não em effect · invariante
     #10) · carimba as metas criadas e agrupa no Smart Filter (Fase 2). */
  const [importStamp, setImportStamp] = useState(() => formatDateTime(new Date()));
  const handleSelectFiles = useCallback(
    (incoming: File[]) => {
      setImportStamp(formatDateTime(new Date()));
      selectFiles(incoming);
    },
    [selectFiles],
  );

  /* Avisa o pai UMA vez por importação com metas criadas · o `importId` guarda
     qual já foi reportada, pra reabrir o resultado não duplicar os cards. */
  const reportedImportRef = useRef<string | null>(null);
  useEffect(() => {
    if (status === 'result' && summary && summary.created > 0 && summary.importId !== reportedImportRef.current) {
      reportedImportRef.current = summary.importId;
      onImported?.(summary, importStamp);
    }
  }, [status, summary, onImported, importStamp]);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  /* Arquivo estático em public/ · âncora simples, sem Blob. */
  const handleDownloadTemplate = useCallback(() => {
    const anchor = document.createElement('a');
    anchor.href = TEMPLATE_PATH;
    anchor.download = TEMPLATE_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, []);

  const handleDownloadReport = useCallback(() => {
    if (!summary) return;
    downloadText(`relatorio-importacao-metas-${summary.importId}.csv`, buildReportCsv(summary));
  }, [summary]);

  /* Itens do seletor de referência (handoff) · cada um força um estado de falha
     no modal central via `showFailure`, sem provocar a falha no fluxo. Só o
     rótulo · sem ícone. */
  const failureRefItems = useMemo<DropdownMenuItem[]>(
    () =>
      FAILURE_REF_OPTIONS.map((option) => ({
        id: option.id,
        label: option.label,
        onSelect: () => showFailure(option.failure),
      })),
    [showFailure],
  );

  /* Cenário do resultado · o dropdown "Ver estado" agora mora no header do modal
     (mesma linha do título). Começa no que a importação produziu e reseta a cada
     nova importação · padrão de "ajustar estado quando prop muda" no render. */
  const [scenarioOverride, setScenarioOverride] = useState<ResultScenario | null>(null);
  const [scenarioImportId, setScenarioImportId] = useState<string | null>(null);
  if (summary && summary.importId !== scenarioImportId) {
    setScenarioImportId(summary.importId);
    setScenarioOverride(null);
  }
  const resultScenario: ResultScenario = scenarioOverride ?? (summary ? scenarioOf(summary) : 'created');
  const isScenario = (value: string): value is ResultScenario =>
    RESULT_SCENARIO_OPTIONS.some((o) => o.value === value);
  const handleScenarioChange = (value: string) => {
    if (isScenario(value)) setScenarioOverride(value);
  };

  const isProcessing = status === 'processing';
  const hasIssues = summary ? summary.failed > 0 || summary.duplicated > 0 : false;

  /* --- Estado de falha · modal de alerta EMPILHADO ------------------------- */
  /* A falha aparece como um Modal do DS SEPARADO, por cima do modal de inserir
     metas (backdrop próprio dimando o modal de baixo). Cada tipo vira ícone +
     variant (cor da bolinha) + copy. Sem pattern de anéis · só a bolinha. */
  const failureView =
    status === 'failure' && failure
      ? failure.kind === 'unreadable-file'
        ? {
            variant: 'error' as const,
            icon: 'file-x-02' as const,
            title: 'Não foi possível ler o arquivo',
            subtitle: failure.fileName
              ? `O arquivo ${failure.fileName} não está em um formato aceito. Nenhuma meta foi criada.`
              : 'O arquivo não está em um formato aceito. Nenhuma meta foi criada.',
          }
        : {
            variant: 'warning' as const,
            icon: 'alert-triangle' as const,
            title: 'A importação foi interrompida',
            subtitle:
              failure.createdBeforeStop === undefined
                ? 'O processamento parou antes de terminar. As metas já criadas permanecem na lista.'
                : `O processamento parou antes de terminar. As ${failure.createdBeforeStop} metas já criadas permanecem na lista.`,
          }
      : null;

  /* O modal principal NUNCA mostra a falha · atrás do alerta ele fica no passo
     de base (form vazio, ou arquivo já escolhido se houver). */
  const baseStatus: ImportStatus =
    status === 'failure' ? (files.length > 0 ? 'ready' : 'idle') : status;
  const baseProcessing = baseStatus === 'processing';

  /* --- Header do modal principal ------------------------------------------ */
  let title: ReactNode = 'Inserir metas em massa';
  let subtitle: string | undefined =
    `Crie várias metas de uma vez a partir da planilha modelo. Aceita ${FORMATS_LABEL}.`;

  if (baseProcessing) {
    title = 'Importando metas';
    subtitle = undefined;
  } else if (baseStatus === 'result') {
    subtitle = undefined;
    /* Título + seletor "Ver estado" na MESMA linha (space-between) · o seletor
       controla qual cenário do resultado é exibido. */
    title = (
      <div className={styles.resultHeader}>
        <span className={styles.resultTitle}>Resultado da importação</span>
        <div className={styles.resultScenario}>
          <span className={styles.resultScenarioLabel}>Ver estado</span>
          <div className={styles.resultScenarioSelect}>
            <Select
              id="import-result-scenario"
              options={RESULT_SCENARIO_OPTIONS}
              value={resultScenario}
              onChange={handleScenarioChange}
            />
          </div>
        </div>
      </div>
    );
  }

  /* --- Anúncio pro leitor de tela ----------------------------------------- */
  /* Uma região aria-live só, sem sobrepor quem já anuncia sozinho (a barra de
     progresso e o Alert de resultado). Na falha, garante a frase completa. */
  let liveMessage = '';
  if (isProcessing) {
    liveMessage = 'Importando metas. Isso pode levar alguns segundos.';
  } else if (failureView && failure) {
    liveMessage =
      failure.kind === 'unreadable-file'
        ? 'O arquivo não está em um formato aceito. Nenhuma meta foi criada.'
        : 'A importação foi interrompida. As metas já criadas permanecem na lista.';
  }

  /* --- Corpo do modal principal ------------------------------------------- */
  let body: ReactNode;

  if (baseStatus === 'result' && summary) {
    body = <ImportResultPanel summary={summary} scenario={resultScenario} />;
  } else if (baseProcessing) {
    body = (
      <div className={styles.processing}>
        {determinate && progress ? (
          <>
            <ProgressBar
              value={progress.processed}
              max={progress.total}
              label={`Importando metas: ${progress.processed} de ${progress.total} linhas`}
            />
            <span className={styles.processingCount}>
              {progress.processed} de {progress.total} linhas
            </span>
          </>
        ) : (
          /* Sem progresso por linha do backend · barra indeterminada, sem
             percentual e sem contagem, pra não inventar número. */
          <div
            className={styles.indeterminate}
            role="progressbar"
            aria-label="Importando metas"
            aria-valuetext="Em andamento"
          >
            <span className={styles.indeterminateFill} />
          </div>
        )}

        <p className={styles.processingText}>
          Validando e criando metas. Não feche esta janela até a conclusão · um novo envio fica
          bloqueado enquanto o arquivo é processado.
        </p>

        {files[0] && (
          <p className={styles.processingFile}>
            <Icon name="file-05" size={16} aria-hidden="true" />
            <span>{files[0].name}</span>
          </p>
        )}
      </div>
    );
  } else {
    body = (
      <div className={styles.form}>
        <div className={styles.field}>
          <span className={styles.fieldLabel}>Identificador da importação</span>
          {/* Data e hora do lote · carimba cada meta criada e vira o filtro
              "Metas em massa" no Smart Filter (Fase 2). O rótulo bate com o
              conteúdo (data e hora), não mais com a lista de destino. */}
          <div className={styles.target}>
            <Icon name="clock" size={16} aria-hidden="true" />
            <span>{importStamp}</span>
          </div>
        </div>

        <div className={styles.field}>
          {/* Rótulo + interrogação · as regras de preenchimento vivem no tooltip,
              pra não pesar o form. A validação olha só o arquivo, então isto é
              orientação de como preencher. */}
          <span className={styles.fieldLabelRow}>
            <span className={styles.fieldLabel}>Planilha modelo</span>
            <Tooltip
              text={TEMPLATE_RULE_MAIN}
              supportingText={TEMPLATE_RULE_SUPPORT}
              side="right"
              arrow
            >
              <button
                type="button"
                className={styles.helpBtn}
                aria-label="Como preencher a planilha modelo"
              >
                <Icon name="help-circle" size={15} />
              </button>
            </Tooltip>
          </span>
          <div className={styles.templateRow}>
            <span className={styles.templateName}>
              <Icon name="file-05" size={16} aria-hidden="true" />
              <span>{TEMPLATE_FILENAME}</span>
            </span>
            <Button
              variant="secondary"
              size="sm"
              iconLeading={<Icon name="download-01" size={16} />}
              onClick={handleDownloadTemplate}
            >
              Baixar modelo
            </Button>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.fieldLabel}>Arquivo preenchido</span>
          <ImportFileField files={files} onFilesAdd={handleSelectFiles} onFileRemove={clearFile} />
        </div>
      </div>
    );
  }

  /* --- Rodapé do modal principal ------------------------------------------ */
  let actions: ReactNode;

  if (baseProcessing) {
    /* Nenhuma ação · fechar e reenviar ficam bloqueados de propósito. */
    actions = undefined;
  } else if (baseStatus === 'result') {
    actions = (
      <div className={styles.footer}>
        <Button
          variant="secondary"
          iconLeading={<Icon name="upload-01" size={20} />}
          onClick={sendAnother}
        >
          Enviar outro arquivo
        </Button>
        <div className={styles.footerRight}>
          {hasIssues && (
            /* Tooltip explica o que "ocorrências" agrupa · abre no hover E no
               foco (portanto acessível por teclado). */
            <Tooltip
              text="Relatório de erros"
              supportingText="Linhas com erro e metas que já existiam na lista, com o motivo de cada uma."
              side="top"
              arrow
            >
              <Button
                variant="secondary"
                iconLeading={<Icon name="download-01" size={20} />}
                onClick={handleDownloadReport}
              >
                Baixar relatório de erros
              </Button>
            </Tooltip>
          )}
          {/* Metas criadas já aparecem na lista atrás do modal · a ação primária
              leva pra lá. Sem metas criadas, "Concluir" apenas fecha. */}
          <Button variant="primary" onClick={handleClose}>
            {summary && summary.created > 0 ? 'Ver metas na lista' : 'Concluir'}
          </Button>
        </div>
      </div>
    );
  } else {
    actions = (
      <div className={styles.footer}>
        <Button variant="secondary" onClick={handleClose}>
          Cancelar
        </Button>
        <div className={styles.footerRight}>
          <Button
            variant="primary"
            iconLeading={<Icon name="upload-01" size={20} />}
            disabled={!canStart}
            onClick={start}
          >
            Importar metas
          </Button>
        </div>
      </div>
    );
  }

  /* --- Rodapé do modal de alerta de falha (empilhado) --------------------- */
  let failureActions: ReactNode = null;
  if (failureView && failure) {
    failureActions =
      failure.kind === 'unreadable-file' ? (
        /* Arquivo ilegível · "Baixar modelo" e "Escolher outro arquivo". */
        <div className={styles.alertActions} ref={alertActionsRef}>
          <Button
            variant="secondary"
            iconLeading={<Icon name="download-01" size={20} />}
            onClick={handleDownloadTemplate}
          >
            Baixar modelo
          </Button>
          <Button variant="primary" onClick={sendAnother}>
            Escolher outro arquivo
          </Button>
        </div>
      ) : (
        /* Interrompido · "Ver lista de metas" (as já criadas estão lá) e
           "Reenviar arquivo". */
        <div className={styles.alertActions} ref={alertActionsRef}>
          <Button variant="secondary" onClick={handleClose}>
            Ver lista de metas
          </Button>
          <Button
            variant="primary"
            iconLeading={<Icon name="upload-01" size={20} />}
            onClick={start}
          >
            Reenviar arquivo
          </Button>
        </div>
      );
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={title}
        subtitle={subtitle}
        maxWidth={MAX_WIDTH[baseStatus]}
        maxHeight={baseProcessing ? undefined : 'viewport'}
        /* Processando: nem overlay, nem Escape, nem X · a carga não pode ser
           interrompida por clique acidental. */
        dismissible={!baseProcessing}
        closeButton={!baseProcessing}
        actions={actions}
      >
        {body && (
          <div ref={bodyRef} tabIndex={-1} className={styles.body}>
            {body}
          </div>
        )}
      </Modal>

      {/* Modal de alerta de falha · EMPILHADO por cima do modal de inserir metas.
          `baseZIndex` acima do principal (100) · o overlay próprio do DS escurece
          o modal de baixo. Bolinha colorida com o ícone, SEM pattern de anéis. */}
      {failureView && (
        <Modal
          open
          onClose={dismissFailure}
          title={failureView.title}
          subtitle={failureView.subtitle}
          featuredIcon={<Icon name={failureView.icon} size={24} />}
          featuredIconVariant={failureView.variant}
          featuredIconShape="circle"
          maxWidth={440}
          baseZIndex={200}
          actions={failureActions}
        />
      )}

      {/* Região aria-live fora dos Modais · sempre no DOM, anuncia progresso e
          falha. */}
      <span className={styles.liveRegion} aria-live="polite">
        {liveMessage}
      </span>

      {/* Seletor de referência (handoff) · botão flutuante FORA do modal, no
          canto superior direito. Clicar força um estado de falha (que aparece
          empilhado) · ferramenta pro dev/PO, não faz parte do fluxo do usuário.
          Some no resultado: uma vez que a importação rodou e as linhas com erro
          já aparecem, pré-visualizar falha não faz mais sentido. */}
      {open && status !== 'result' && (
        <div className={styles.failureRef}>
          <DropdownMenu
            placement="bottom-end"
            items={failureRefItems}
            trigger={
              <Button
                variant="secondary"
                size="sm"
                iconTrailing={<Icon name="chevron-down" size={16} />}
              >
                Estados de falha
              </Button>
            }
          />
        </div>
      )}
    </>
  );
}
