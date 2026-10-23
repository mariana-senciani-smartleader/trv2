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

/** `draft` = "Em construção" · ainda não foi ativada, o construtor está aberto. */
export type SurveyStatus = 'draft' | 'active' | 'paused' | 'finished';
export type SurveyCadence = 'once' | 'weekly' | 'monthly' | 'quarterly';

/** Os 7 tipos canônicos do módulo (`.nutshell/product/pesquisas-types.md`). */
export type SurveyType =
  | 'pulse'
  | 'enps'
  | 'climate'
  | 'preference'
  | 'engagement'
  | 'satisfaction'
  | 'psychosocial';

export interface SurveyPeriod {
  /** ISO `YYYY-MM-DD`. */
  startsAt: string;
  /** ISO `YYYY-MM-DD` · `null` = sem data de fim ("A partir de"). */
  endsAt: string | null;
}

/** Uma linha da lista de pesquisas. */
export interface SurveyListItem {
  id: string;
  name: string;
  type: SurveyType;
  status: SurveyStatus;
  /** ISO `YYYY-MM-DD`. */
  createdAt: string;
  period: SurveyPeriod;
  /** Posição definida em "Ordenação de pesquisas" · `null` = sem ordem definida. */
  order: number | null;
}

/**
 * Emojis animados das escalas · nomes do `emoji_path` do Smartleader atual
 * (`ResearchScaleSeeder` da api-smartleader), que apontam pro GIF
 * `img/research/emojis/<nome>.gif` do ng-app.
 */
export type SurveyEmojiName =
  | 'loudly-crying'
  | 'worried'
  | 'expressionless'
  | 'smiling-with-smiling-eyes'
  | 'happy';

export interface RespondentScaleOption {
  /** Valor gravado na resposta (`scale_value`). */
  value: number;
  label: string;
  /** Só nas escalas com emoji (`flag_has_emoji`). */
  emoji?: SurveyEmojiName;
}

/**
 * Como as opções aparecem · `numeric` = caixas com o número (e-NPS), `emoji` =
 * emoji animado + rótulo (Sentimentos), `text` = só o rótulo.
 */
export type RespondentScaleStyle = 'numeric' | 'emoji' | 'text';

/** Pergunta de escala · o colaborador escolhe uma opção e pode comentar. */
export interface RespondentScaleQuestion {
  id: string;
  kind: 'scale';
  style: RespondentScaleStyle;
  title: string;
  options: RespondentScaleOption[];
  /** `null` = a pergunta não tem comentário (`flag_has_comment`). */
  comment: {
    label: string;
    /** `flag_is_required_comment` · cobrado no Enviar, não trava o botão. */
    required: boolean;
  } | null;
}

/** Pergunta de resposta aberta · só o campo de texto, sem escala (`scale_type` 3 no legado). */
export interface RespondentTextQuestion {
  id: string;
  kind: 'text';
  title: string;
  /** `flag_is_required` · trava o Próximo enquanto estiver vazio. */
  required: boolean;
}

export type RespondentQuestion = RespondentScaleQuestion | RespondentTextQuestion;

/**
 * Resposta em andamento · só existe na tela, nada é gravado na prévia. `value` é a
 * opção da escala (sempre `null` na resposta aberta); `comment` é o comentário da
 * escala ou o texto da resposta aberta.
 */
export interface AnswerDraft {
  value: number | null;
  comment: string;
}

/**
 * Anonimato da pesquisa, como no Smartleader atual:
 * `anonymous` = a pesquisa inteira é anônima (selo "Pesquisa Anônima");
 * `optional` = cada colaborador escolhe ("Enviar Anonimamente");
 * `identified` = nenhum dos dois.
 */
export type RespondentAnonymity = 'anonymous' | 'optional' | 'identified';

/**
 * Onde o colaborador responde, como no Smartleader atual:
 * `modal` = tudo num modal (Sentimentos e e-NPS, `ResearchModal`);
 * `player` = tela inteira, uma questão por vez (Clima, Engajamento, Psicossocial e
 * Satisfação, `ResearchPlayer`).
 */
export type RespondentPresentation = 'modal' | 'player';

/** Tela de sensibilização antes da 1ª questão (só no `player`) · configurada pelo admin. */
export interface RespondentIntro {
  /** Imagem opcional entre o título e a descrição. */
  imageSrc: string | null;
  /** Subtítulo da descrição, quando houver. */
  heading: string | null;
  text: string;
}

/** O que o colaborador vê ao abrir a pesquisa. */
export interface RespondentView {
  presentation: RespondentPresentation;
  anonymity: RespondentAnonymity;
  /**
   * Mínimo de caracteres dos textos (`min_characters` da conta no legado) · 0 = sem
   * mínimo. Vale pra resposta aberta e comentário na tela inteira.
   */
  minCharacters: number;
  /** Obrigatória no `player`; `null` no `modal`. */
  intro: RespondentIntro | null;
  questions: RespondentQuestion[];
}

/** O que o construtor da pesquisa em construção mostra no cabeçalho e nas abas. */
export interface SurveyDraft extends SurveyListItem {
  cadence: SurveyCadence;
  /** Quantas questões já estão configuradas · o número na aba "Questão". */
  questionCount: number;
  /** A pesquisa como o colaborador vê · `null` enquanto o tipo não tem a tela montada. */
  respondentView: RespondentView | null;
}

export type SurveyDraftResult =
  | { status: 'not-found' }
  | { status: 'denied' }
  | { status: 'ok'; draft: SurveyDraft };

export type SurveyListResult = { status: 'denied' } | { status: 'ok'; items: SurveyListItem[] };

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

/* ------------------------------------------------------------------------------
 * Plano de ação (card 86ajjn4zq, Atlântica)
 *
 * O Smartleader atual não guarda quem criou o plano e só confere a empresa de quem
 * pede · qualquer pessoa da conta edita qualquer plano pela API. Aqui o plano ganha
 * dono (`creatorId`), a chave de edição do responsável e o histórico. Ver PORT.md §10.
 * ---------------------------------------------------------------------------- */

/** Uma pessoa da conta que aparece no plano (criador, responsável, autor de evento). */
export interface PlanPerson {
  id: string;
  name: string;
  /** Cargo · texto de apoio no seletor de responsável. */
  jobTitle: string;
  profile: ProfileRole;
  /** Líder direto · decide quem um Líder pode escolher como responsável. */
  leaderId: string | null;
  /** `false` = desligada da empresa · continua no histórico, sai dos seletores. */
  active: boolean;
}

/** Quem está olhando · o id da pessoa logada, o perfil dela e quem ela lidera. */
export interface ActionPlanViewer {
  userId: string;
  profile: ProfileRole;
  /**
   * Liderados de quem olha (a mesma hierarquia usada pra escolher o responsável) ·
   * o Líder vê, em leitura, os planos de que eles são responsáveis (Victor, 14/10/2026).
   */
  teamMemberIds: readonly string[];
}

/**
 * `to-start` antes da data de início; `in-progress` da data de início em diante,
 * sem depender de check; `late` depois da data de fim com atividade pendente;
 * `done` com todas as atividades em 100%.
 */
export type ActionPlanStatus = 'to-start' | 'in-progress' | 'late' | 'done';

export interface ActionPlanActivity {
  id: string;
  name: string;
  /** 0..100 · o check é o atalho pra 100, como no Smartleader atual. */
  progress: number;
}

/** O que muda num plano · vira uma linha do histórico com quem fez e quando. */
export type ActionPlanChange =
  | { kind: 'created' }
  | { kind: 'duplicated'; sourcePlanName: string }
  | { kind: 'renamed'; from: string; to: string }
  | { kind: 'period-changed'; from: { startsAt: string; endsAt: string }; to: { startsAt: string; endsAt: string } }
  | { kind: 'responsible-changed'; fromId: string; toId: string }
  | { kind: 'observations-changed' }
  | { kind: 'notifications-changed'; enabled: boolean }
  | { kind: 'responsible-edit-changed'; enabled: boolean }
  | { kind: 'activity-added'; activityName: string }
  | { kind: 'activity-removed'; activityName: string }
  | { kind: 'activity-renamed'; from: string; to: string }
  | { kind: 'activity-progress'; activityName: string; from: number; to: number }
  /** O último check fechou o plano · ou um check desfeito o reabriu. */
  | { kind: 'completed' }
  | { kind: 'reopened' }
  | { kind: 'deleted' };

export type ActionPlanChangeKind = ActionPlanChange['kind'];

/** Linha do histórico · `at` é carimbado por quem grava (servidor), nunca pela tela. */
export type ActionPlanEvent = ActionPlanChange & {
  id: string;
  /** ISO 8601 com hora. */
  at: string;
  actorId: string;
};

export interface ActionPlan {
  id: string;
  surveyId: string;
  name: string;
  /** ISO `YYYY-MM-DD`. */
  startsAt: string;
  /** ISO `YYYY-MM-DD` · a "Data de entrega" da tabela. */
  endsAt: string;
  /** Quem criou · o único que edita (além do responsável com a chave). Não muda depois de criado. */
  creatorId: string;
  responsibleId: string;
  /** Chave do criador · ligada, o responsável também edita o plano. É do plano, não da pessoa: vale pro novo responsável depois de uma transferência. */
  responsibleCanEdit: boolean;
  notificationsEnabled: boolean;
  observations: string;
  activities: ActionPlanActivity[];
  /** `null` = ativo · excluído fica guardado pro histórico (o Admin consulta). */
  deletedAt: string | null;
  /** Mais recente por último. */
  history: ActionPlanEvent[];
}

/** O formulário de criar/editar · datas e responsável começam vazios no "novo". */
export interface ActionPlanDraft {
  name: string;
  startsAt: string | null;
  endsAt: string | null;
  responsibleId: string | null;
  activities: ActionPlanActivity[];
  observations: string;
  notificationsEnabled: boolean;
  responsibleCanEdit: boolean;
}

export type ActionPlanDraftField = 'name' | 'startsAt' | 'endsAt' | 'responsibleId' | 'activities';

export type ActionPlanDraftErrors = Partial<Record<ActionPlanDraftField, string>>;

/** Como quem olha se relaciona com o plano · decide o texto de apoio do modal. */
export type ActionPlanRelation = 'creator' | 'admin' | 'responsible' | 'leader' | 'none';

export interface ActionPlanPermissions {
  relation: ActionPlanRelation;
  canView: boolean;
  /** Nome, datas, atividades e observações · criador e responsável com a chave. */
  canEdit: boolean;
  /** Check e % das atividades · também no modo leitura. */
  canUpdateProgress: boolean;
  /** Trocar o responsável (transferir) · criador e Admin. */
  canChangeResponsible: boolean;
  /** Configurações do plano (notificações e "Responsável pode editar o plano") · só o criador. */
  canChangeSettings: boolean;
  /** Criador e Admin, em qualquer status · o responsável que não criou não exclui. */
  canDelete: boolean;
  /** Abre um plano novo a partir deste · quem duplica vira o criador. */
  canDuplicate: boolean;
}

export type ActionPlanDenial = 'profile' | 'not-involved' | 'deleted';

export type ActionPlanMutationResult =
  | { ok: true; planId: string }
  | { ok: false; reason: 'not-found' | 'denied' | 'invalid'; errors?: ActionPlanDraftErrors };
