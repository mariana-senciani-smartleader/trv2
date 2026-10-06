/**
 * Pesquisas · contratos de dados do relatório "Resultados com comentários" (e-NPS).
 *
 * A forma nasce do card 86ajjk90g e da extração do Allan (`nota | classificacao |
 * comentario`). Os nomes NÃO foram verificados contra a API · ver PORT.md §3.
 */
import type { ProfileRole } from '../../../contexts/ProfileContext';

export interface SurveySummary {
  id: string;
  name: string;
  /** Mínimo de respondentes distintos no escopo pro Gestor ver resultados (config da pesquisa). */
  minRespondents: number;
  /** O Admin liberou pros gestores a visibilidade dos resultados da equipe. */
  teamVisibilityReleased: boolean;
}

export interface NpsQuestion {
  id: string;
  /** Título exibido na coluna Pergunta e no filtro. */
  title: string;
  /** Posição na pesquisa (1..n) · ordena as linhas e as opções do filtro. */
  position: number;
}

export interface SurveyPulse {
  id: string;
  /** ISO `YYYY-MM-DD`. */
  startsAt: string;
  /** ISO `YYYY-MM-DD` · `null` = pulso em andamento. */
  endsAt: string | null;
}

/**
 * Uma resposta a UMA pergunta NPS · vira uma linha do relatório.
 * Não carrega identidade do respondente: o relatório não pode identificar ninguém.
 */
export interface NpsAnswer {
  id: string;
  questionId: string;
  /** `null` quando a pesquisa não tem pulsos. */
  pulseId: string | null;
  score: number;
  /** `null` ou só espaço = não comentou. */
  comment: string | null;
}

/** Payload do relatório · as respostas já chegam recortadas pelo escopo de quem pede. */
export interface NpsCommentsReport {
  survey: SurveySummary;
  questions: NpsQuestion[];
  /** Vazio = pesquisa sem pulsos configurados (a coluna Pulso some). */
  pulses: SurveyPulse[];
  answers: NpsAnswer[];
}

export type CommentsReportDenial =
  | 'profile'
  | 'team-visibility-not-released'
  | 'below-min-respondents';

export type CommentsReportAccess =
  | { granted: true }
  | { granted: false; reason: CommentsReportDenial };

export interface CommentsReportAccessInput {
  profile: ProfileRole;
  teamVisibilityReleased: boolean;
  minRespondents: number;
  /** Respondentes distintos no escopo visível de quem pede · contado pelo servidor. */
  scopeRespondentCount: number;
}

export type NpsCommentsReportResult =
  | { status: 'not-found' }
  | { status: 'denied'; survey: SurveySummary; reason: CommentsReportDenial }
  | { status: 'ok'; report: NpsCommentsReport };

/** Linha pronta pra tabela e pro XLSX · as duas saídas leem a mesma estrutura. */
export interface NpsCommentRow {
  id: string;
  questionId: string;
  questionTitle: string;
  /** `null` quando a pesquisa não tem pulsos. */
  pulseLabel: string | null;
  score: number;
  /** `null` = em branco (a linha continua no relatório). */
  comment: string | null;
}

export interface CommentRowFilters {
  /** Vazio = todas as perguntas. */
  questionIds: string[];
  query: string;
}

export type SurveyStatus = 'active' | 'paused' | 'finished';
export type SurveyCadence = 'once' | 'monthly' | 'quarterly';

/** O que o cabeçalho da tela da pesquisa mostra (hero, metadados e abas). */
export interface SurveyDetail {
  survey: SurveySummary;
  status: SurveyStatus;
  cadence: SurveyCadence;
  /** ISO `YYYY-MM-DD` · início da coleta. */
  startsAt: string;
  questions: NpsQuestion[];
  /** Vazio = pesquisa sem pulsos (o seletor de pulsos some). */
  pulses: SurveyPulse[];
}

export type SurveyDetailResult =
  | { status: 'not-found' }
  | { status: 'denied' }
  | {
      status: 'ok';
      detail: SurveyDetail;
      /** Decide a aba Relatórios do Gestor (cenário 3 do card) · mesma regra do relatório. */
      reportsAccess: CommentsReportAccess;
    };
