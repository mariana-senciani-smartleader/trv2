import type { TagProps } from '@smartleader/ui';
import { buildScenarioSummary } from './mockImport';
import type { ImportSummary } from './types';

/**
 * Histórico de cargas · alimenta o "Relatório de importação de metas" (Exportar da Lista).
 *
 * Espelha o "Relatório de atualizações via excel" do Gerenciamento de Equipe
 * (ng-app, `components/employee/management/Reports.vue`): uma linha por planilha
 * enviada, com status, quem enviou, quando, e os totais por desfecho. Em Metas os
 * totais são criadas / com erro / já existiam.
 *
 * Nesta versão a carga roda no modal e só avisa a Lista quando conclui, então o
 * registro já nasce com o desfecho · não existe linha "Processando". Em produção
 * o histórico vem do backend e inclui as cargas em andamento.
 */

/** Situação de uma carga.
 *  - `completed`: todas as linhas viraram meta.
 *  - `completed-with-issues`: parte criada, parte com erro ou já existente.
 *  - `no-goals-created`: terminou, mas nenhuma linha virou meta.
 *  - `interrupted`: parou no meio · o que entrou permanece. */
export type ImportRecordStatus = 'completed' | 'completed-with-issues' | 'no-goals-created' | 'interrupted';

export interface ImportRecord {
  /** Id do lote · é o `importId` carimbado em cada meta criada. */
  id: string;
  fileName: string;
  status: ImportRecordStatus;
  sentBy: string;
  sentAt: Date;
  /** Data e hora do lote · mesmo carimbo das metas criadas. */
  stamp: string;
  created: number;
  failed: number;
  duplicated: number;
  /** Resumo completo · `null` quando a carga caiu no meio. */
  summary: ImportSummary | null;
}

/* O pacote exporta `TagProps`, não a união de cores · deriva daqui. */
type TagColor = NonNullable<TagProps['color']>;

export const STATUS_META: Record<ImportRecordStatus, { label: string; color: TagColor }> = {
  completed: { label: 'Concluída', color: 'success' },
  'completed-with-issues': { label: 'Concluída com ocorrências', color: 'warning' },
  'no-goals-created': { label: 'Nenhuma meta criada', color: 'error' },
  interrupted: { label: 'Interrompida', color: 'error' },
};

/** Quem envia nesta demonstração · o Nutshell não tem usuário logado com nome. */
export const CURRENT_USER_NAME = 'Ana Pereira da Silva';

/** "02/09/2026 · 15:42" · mesmo formato do identificador do lote no modal. */
export function formatImportStamp(d: Date): string {
  const day = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(d);
  const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(d);
  return `${day} · ${time}`;
}

function statusOfSummary(summary: ImportSummary): ImportRecordStatus {
  if (summary.created === 0) return 'no-goals-created';
  if (summary.failed > 0 || summary.duplicated > 0) return 'completed-with-issues';
  return 'completed';
}

/** Registro de uma carga concluída no modal. */
export function recordFromSummary(
  summary: ImportSummary,
  stamp: string,
  fileName: string,
  sentAt = new Date(),
): ImportRecord {
  return {
    id: summary.importId,
    fileName,
    status: statusOfSummary(summary),
    sentBy: CURRENT_USER_NAME,
    sentAt,
    stamp,
    created: summary.created,
    failed: summary.failed,
    duplicated: summary.duplicated,
    summary,
  };
}

function interruptedRecord(id: string, fileName: string, sentAt: Date, created: number): ImportRecord {
  return {
    id,
    fileName,
    status: 'interrupted',
    sentBy: CURRENT_USER_NAME,
    sentAt,
    stamp: formatImportStamp(sentAt),
    created,
    failed: 0,
    duplicated: 0,
    summary: null,
  };
}

/** Cargas anteriores · dão corpo ao relatório na primeira visita. O `importId`
 *  de cada resumo é sobrescrito pelo id do lote, pra bater com as metas criadas
 *  e com o filtro "Metas em massa". */
function seedFromSummary(id: string, fileName: string, sentAt: Date, summary: ImportSummary): ImportRecord {
  return recordFromSummary({ ...summary, importId: id }, formatImportStamp(sentAt), fileName, sentAt);
}

export const SEED_RECORDS: ImportRecord[] = [
  interruptedRecord('seed-3', 'metas-operacoes-2026-2.xlsx', new Date(2026, 8, 30, 16, 12), 42),
  seedFromSummary('seed-2', 'metas-comercial-2026-2.xlsx', new Date(2026, 8, 22, 10, 47), buildScenarioSummary('mixed', 902)),
  seedFromSummary('seed-1', 'metas-diretoria-2026-2.xlsx', new Date(2026, 8, 15, 9, 5), buildScenarioSummary('created', 901)),
];
