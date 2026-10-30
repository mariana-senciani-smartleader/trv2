import { useCallback, useEffect, useRef, useState } from 'react';
import type { UploadedFile } from '@smartleader/ui';
import {
  ALLOWED_EXTENSIONS,
  type ImportFailure,
  type ImportProgress,
  type ImportSummary,
} from './types';
import { MOCK_TOTAL_ROWS, buildMockOutcome } from './mockImport';

/**
 * Estado do fluxo de importação em massa.
 *
 * `idle` sem arquivo · `ready` arquivo escolhido e válido · `processing` em
 * andamento (não fecha o modal) · `result` concluído (mesmo que parcialmente) ·
 * `failure` falha de envio ou processamento, que é coisa diferente de erro por
 * linha.
 */
export type ImportStatus = 'idle' | 'ready' | 'processing' | 'result' | 'failure';

/**
 * Teto de tamanho do arquivo.
 *
 * `null` = sem limite definido, e o front NÃO inventa um: um teto chutado
 * recusaria arquivo que o backend aceita. Quando o número vier (pendência 1 do
 * `mockImport.ts`), basta preencher aqui · a validação e o texto de formatos
 * aceitos passam a mostrar o limite sozinhos.
 */
const MAX_FILE_SIZE_BYTES: number | null = null;

/**
 * A API reporta progresso linha a linha?
 *
 * `true` → barra determinada ("X de N linhas"). `false` → indeterminada.
 * As duas variações estão implementadas · esta constante troca entre elas.
 * Vira resposta do backend quando a pendência 2 do `mockImport.ts` fechar.
 */
const BACKEND_REPORTS_ROW_PROGRESS = true;

/** Duração simulada do processamento. */
const MOCK_DURATION_MS = 2200;
const MOCK_TICK_MS = 180;

export interface UseBulkImportResult {
  status: ImportStatus;
  /** Sempre 0 ou 1 item · a carga é de um arquivo por vez. */
  files: UploadedFile[];
  progress: ImportProgress | null;
  summary: ImportSummary | null;
  failure: ImportFailure | null;
  /** `true` quando a barra pode mostrar "X de N". */
  determinate: boolean;
  canStart: boolean;
  selectFiles: (incoming: File[]) => void;
  clearFile: () => void;
  start: () => void;
  /** Volta pro início SEM fechar o modal · usado por "Enviar outro arquivo". */
  sendAnother: () => void;
  /** Força um estado de falha · seletor de referência (handoff). */
  showFailure: (failure: ImportFailure) => void;
  /** Fecha só o modal de alerta de falha, voltando pro modal principal atrás
   *  (form ou arquivo escolhido) · sem fechar o modal de importação. */
  dismissFailure: () => void;
  /** Zera tudo · usado ao fechar o modal. */
  reset: () => void;
}

const hasAllowedExtension = (name: string) =>
  ALLOWED_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext));

export function useBulkImport(): UseBulkImportResult {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [failure, setFailure] = useState<ImportFailure | null>(null);

  const fileCounter = useRef(0);
  /* Quantas cargas já rodaram nesta sessão · escolhe o cenário do mock. */
  const attempt = useRef(0);
  const tickRef = useRef<number | undefined>(undefined);
  const doneRef = useRef<number | undefined>(undefined);

  const clearTimers = useCallback(() => {
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (doneRef.current) window.clearTimeout(doneRef.current);
    tickRef.current = undefined;
    doneRef.current = undefined;
  }, []);

  /* Só cleanup no unmount · nada de setState aqui (invariante #10). */
  useEffect(() => clearTimers, [clearTimers]);

  const selectFiles = useCallback((incoming: File[]) => {
    const file = incoming[0];
    if (!file) return;

    /* O front valida SÓ extensão e tamanho · regra de linha é do backend.
       O `accept` nativo não cobre drag-and-drop, então a checagem é aqui. */
    if (!hasAllowedExtension(file.name)) {
      setFiles([]);
      setFailure({ kind: 'unreadable-file', fileName: file.name });
      setStatus('failure');
      return;
    }

    if (MAX_FILE_SIZE_BYTES !== null && file.size > MAX_FILE_SIZE_BYTES) {
      setFiles([]);
      setFailure({ kind: 'unreadable-file', fileName: file.name });
      setStatus('failure');
      return;
    }

    fileCounter.current += 1;
    setFiles([
      {
        id: `goal-import-${fileCounter.current}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file,
        status: 'complete',
        /* `progress` de propósito ausente · o item do DS renderiza o número como
           percentual de upload, e aqui o arquivo só foi ESCOLHIDO. Mostrar
           "100%" antes de existir envio diria que a carga já aconteceu. */
      },
    ]);
    setFailure(null);
    setStatus('ready');
  }, []);

  const clearFile = useCallback(() => {
    setFiles([]);
    setStatus('idle');
  }, []);

  const start = useCallback(() => {
    attempt.current += 1;
    const seq = attempt.current;

    setStatus('processing');
    setSummary(null);
    setFailure(null);
    setProgress(BACKEND_REPORTS_ROW_PROGRESS ? { processed: 0, total: MOCK_TOTAL_ROWS } : null);

    /* TODO · PONTO DE EXTENSÃO SÍNCRONO ↔ ASSÍNCRONO.
       Hoje é síncrono: o modal fica aberto até o fim e o resultado chega aqui.
       A decisão entre síncrono e assíncrono é do PO e está aberta (uma carga de
       500 linhas presa num modal é decisão de produto, não de estética).
       Quando virar assíncrono, o que muda é SÓ este bloco: em vez de simular e
       resolver localmente, dispara o job, guarda o id e passa a observar o
       progresso (polling ou websocket) · o resto do fluxo, os estados e a UI
       continuam valendo, porque todos consomem `status`/`progress`/`summary`.
       Nesse cenário o modal também passa a poder ser fechado durante o
       processamento, e aí entra o aviso ao concluir. */
    if (BACKEND_REPORTS_ROW_PROGRESS) {
      const step = Math.ceil(MOCK_TOTAL_ROWS / (MOCK_DURATION_MS / MOCK_TICK_MS));
      tickRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (!prev) return prev;
          const processed = Math.min(prev.processed + step, prev.total);
          return { processed, total: prev.total };
        });
      }, MOCK_TICK_MS);
    }

    doneRef.current = window.setTimeout(() => {
      clearTimers();
      const outcome = buildMockOutcome(seq);
      if (outcome.kind === 'summary') {
        setSummary(outcome.summary);
        setStatus('result');
      } else {
        setFailure(outcome.failure);
        setStatus('failure');
      }
      setProgress(null);
    }, MOCK_DURATION_MS);
  }, [clearTimers]);

  /* Força um estado de falha · usado pelo seletor de referência (handoff) pra o
     dev ver o layout central de cada falha sem provocá-la no fluxo. */
  const showFailure = useCallback(
    (f: ImportFailure) => {
      clearTimers();
      setFailure(f);
      setProgress(null);
      setStatus('failure');
    },
    [clearTimers],
  );

  /* Fecha o alerta de falha e volta pro modal principal atrás · mantém o arquivo
     escolhido se houver (volta pra 'ready'), senão pro form vazio ('idle'). */
  const dismissFailure = useCallback(() => {
    setFailure(null);
    setStatus(files.length > 0 ? 'ready' : 'idle');
  }, [files]);

  const sendAnother = useCallback(() => {
    clearTimers();
    setFiles([]);
    setProgress(null);
    setSummary(null);
    setFailure(null);
    setStatus('idle');
  }, [clearTimers]);

  const reset = useCallback(() => {
    clearTimers();
    setFiles([]);
    setProgress(null);
    setSummary(null);
    setFailure(null);
    setStatus('idle');
  }, [clearTimers]);

  return {
    status,
    files,
    progress,
    summary,
    failure,
    determinate: BACKEND_REPORTS_ROW_PROGRESS,
    canStart: status === 'ready' && files.length > 0,
    selectFiles,
    clearFile,
    start,
    sendAnother,
    showFailure,
    dismissFailure,
    reset,
  };
}
