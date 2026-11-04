/**
 * Store mock das pesquisas · DESCARTA no port.
 *
 * Faz o papel do backend: guarda as pesquisas, recorta as respostas pelo escopo de
 * quem pede e aplica a MESMA regra de acesso que a tela usa
 * (`resolveCommentsReportAccess`). Serve o detalhe da pesquisa (`getSurveyDetail`)
 * e o relatório (`nps-comments.ts`).
 *
 * Três pesquisas cobrem os cenários do card (troque o perfil na barra de dev):
 * - `enps-2026` · com pulsos, 2 perguntas, gestor acima do mínimo (cenários 2, 4 a 7, 9);
 * - `enps-onboarding` · sem pulsos, gestor abaixo do mínimo (cenários 1 e 3);
 * - `enps-leadership` · visibilidade de equipe não liberada (cenário 8).
 *
 * Os comentários são fictícios · a extração real da Teknisa anexada ao card não
 * entra no repositório.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import { canOpenSurveyAdmin, resolveCommentsReportAccess } from '../rules';
import type {
  CommentsReportAccess,
  NpsAnswer,
  NpsQuestion,
  SurveyCadence,
  SurveyDetailResult,
  SurveyListItem,
  SurveyPulse,
  SurveyStatus,
  SurveySummary,
} from '../types';

type TeamId = 'team-cs' | 'team-tech' | 'team-ops' | 'team-sales';

const TEAMS: TeamId[] = ['team-cs', 'team-tech', 'team-ops', 'team-sales'];

/** O gestor mock lidera Customer Success · é o escopo que o perfil Líder enxerga. */
const LEADER_TEAM_ID: TeamId = 'team-cs';

type QuestionTopic = 'workplace' | 'product' | 'onboarding' | 'leadership';
type ScoreBand = 'low' | 'mid' | 'high';

/** Só pra escolher o texto do mock · o relatório não exibe classificação (HU). */
function bandFor(score: number): ScoreBand {
  if (score <= 6) return 'low';
  return score <= 8 ? 'mid' : 'high';
}

const COMMENTS: Record<QuestionTopic, Record<ScoreBand, string[]>> = {
  workplace: {
    low: [
      'Salário abaixo do mercado e pouca perspectiva de crescimento.',
      'Muita mudança de prioridade sem explicação. Fica difícil planejar qualquer coisa.',
      'Falta reconhecimento. Entrego além do combinado e ninguém percebe.',
      'Carga de trabalho alta demais nos últimos meses, o time está esgotado.',
      'Processos internos muito burocráticos, qualquer aprovação simples leva semanas e isso trava as entregas que dependem de outras áreas.',
      'A comunicação entre as áreas é ruim e sobra retrabalho.',
      'Não vejo plano de carreira claro no meu time.',
    ],
    mid: [
      'Boa empresa, mas os benefícios poderiam ser melhores.',
      'Gosto do time, só sinto falta de feedback mais frequente.',
      'O modelo híbrido ajuda muito. Falta investir em treinamento.',
      'Ambiente bom, porém a remuneração não acompanha o mercado.',
      'Recomendaria, com ressalvas sobre a organização dos projetos.',
      'Tem melhorado, mas ainda falta clareza nas metas da área.',
    ],
    high: [
      'Ótimo ambiente e liderança muito próxima.',
      'Aprendo todos os dias e tenho autonomia de verdade.',
      'Empresa séria, que cumpre o que promete.',
      'Benefícios bons e flexibilidade de horário.',
      'Sinto que meu trabalho é valorizado.',
      'Pessoas excelentes e muita oportunidade de crescer. Já indiquei dois amigos que entraram no último semestre e os dois estão gostando muito.',
    ],
  },
  product: {
    low: [
      'O produto chega ao cliente com muitos erros.',
      'O atendimento demora a responder os chamados.',
      'Faltou estabilidade nas últimas versões.',
    ],
    mid: [
      'Produto bom, mas a curva de aprendizado é longa.',
      'Atende bem, só precisa de uma interface mais moderna.',
      'Indicaria para empresas de médio porte.',
    ],
    high: [
      'Melhor solução do segmento.',
      'Os clientes elogiam muito o suporte.',
      'Produto completo e confiável.',
    ],
  },
  onboarding: {
    low: [
      'Cheguei sem acesso aos sistemas e fiquei a primeira semana parado.',
      'Ninguém me apresentou ao time, fui descobrindo sozinho.',
    ],
    mid: [
      'A integração foi boa, mas muito concentrada no primeiro dia.',
      'Faltou um material de consulta depois do treinamento.',
    ],
    high: [
      'Fui muito bem recebido, o padrinho ajudou demais.',
      'Trilha de integração clara e bem organizada.',
    ],
  },
  leadership: {
    low: ['Meu gestor quase não está disponível para conversar.', 'Decisões chegam prontas, sem espaço para opinar.'],
    mid: ['Bom gestor, mas as reuniões de alinhamento são raras.', 'Dá autonomia, só falta acompanhar mais de perto.'],
    high: ['Meu gestor dá feedback com frequência e com respeito.', 'Inspira o time e defende a equipe.'],
  },
};

type MockQuestion = NpsQuestion & { topic: QuestionTopic };

interface MockSurveySeed {
  survey: SurveySummary;
  status: SurveyStatus;
  cadence: SurveyCadence;
  /** ISO `YYYY-MM-DD`. */
  startsAt: string;
  questions: MockQuestion[];
  pulses: SurveyPulse[];
  /** Pessoas por time · quem responde em cada pulso é sorteado. */
  headcount: Record<TeamId, number>;
  seed: number;
}

/** Resposta com o que só o servidor conhece · nunca sai deste arquivo. */
interface StoredAnswer extends NpsAnswer {
  teamId: TeamId;
  respondentKey: string;
}

const Q_WORKPLACE: Omit<MockQuestion, 'position'> = {
  id: 'q-workplace',
  title: 'Você recomendaria a empresa como um bom lugar para trabalhar?',
  topic: 'workplace',
};

const SEEDS: MockSurveySeed[] = [
  {
    survey: { id: 'enps-2026', name: 'Pesquisa e-NPS 2026', minRespondents: 5, teamVisibilityReleased: true },
    status: 'active',
    cadence: 'monthly',
    startsAt: '2026-03-16',
    questions: [
      { ...Q_WORKPLACE, position: 1 },
      {
        id: 'q-product',
        title: 'Você recomendaria nossos produtos e serviços a amigos e familiares?',
        position: 2,
        topic: 'product',
      },
    ],
    pulses: [
      { id: 'p-2026-03', startsAt: '2026-03-16', endsAt: '2026-04-15' },
      { id: 'p-2026-04', startsAt: '2026-04-16', endsAt: '2026-05-15' },
      { id: 'p-2026-05', startsAt: '2026-05-16', endsAt: '2026-06-15' },
      { id: 'p-2026-06', startsAt: '2026-06-16', endsAt: '2026-07-15' },
      { id: 'p-2026-07', startsAt: '2026-07-16', endsAt: '2026-08-15' },
      { id: 'p-2026-08', startsAt: '2026-08-16', endsAt: '2026-09-15' },
      { id: 'p-2026-09', startsAt: '2026-09-16', endsAt: null },
    ],
    headcount: { 'team-cs': 9, 'team-tech': 14, 'team-ops': 10, 'team-sales': 8 },
    seed: 2026,
  },
  {
    survey: { id: 'enps-onboarding', name: 'e-NPS de integração', minRespondents: 5, teamVisibilityReleased: true },
    status: 'active',
    cadence: 'once',
    startsAt: '2026-08-03',
    questions: [
      {
        id: 'q-onboarding',
        title: 'Você recomendaria nosso processo de integração a quem está chegando?',
        position: 1,
        topic: 'onboarding',
      },
      { ...Q_WORKPLACE, position: 2 },
    ],
    pulses: [],
    headcount: { 'team-cs': 3, 'team-tech': 14, 'team-ops': 10, 'team-sales': 9 },
    seed: 77,
  },
  {
    survey: { id: 'enps-leadership', name: 'e-NPS da liderança', minRespondents: 5, teamVisibilityReleased: false },
    status: 'active',
    cadence: 'quarterly',
    startsAt: '2026-01-05',
    questions: [
      {
        id: 'q-leadership',
        title: 'Você recomendaria seu gestor direto como referência de liderança?',
        position: 1,
        topic: 'leadership',
      },
    ],
    pulses: [
      { id: 'p-2026-q1', startsAt: '2026-01-05', endsAt: '2026-03-31' },
      { id: 'p-2026-q2', startsAt: '2026-04-01', endsAt: '2026-06-30' },
      { id: 'p-2026-q3', startsAt: '2026-07-01', endsAt: null },
    ],
    headcount: { 'team-cs': 9, 'team-tech': 14, 'team-ops': 10, 'team-sales': 8 },
    seed: 913,
  },
];

/** mulberry32 · determinístico, o mock é igual em toda carga. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateAnswers(seed: MockSurveySeed): StoredAnswer[] {
  const random = createRandom(seed.seed);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const drawScore = (): number => {
    const roll = random();
    if (roll < 0.07) return pick([0, 1, 2, 3]);
    if (roll < 0.2) return pick([4, 5, 6]);
    if (roll < 0.48) return pick([7, 8]);
    return pick([9, 10]);
  };

  const people = TEAMS.flatMap((teamId) =>
    Array.from({ length: seed.headcount[teamId] }, (_, index) => ({
      teamId,
      respondentKey: `${teamId}-${index + 1}`,
    })),
  );

  const answers: StoredAnswer[] = [];
  let counter = 0;
  const pulses: (SurveyPulse | null)[] = seed.pulses.length > 0 ? seed.pulses : [null];

  for (const pulse of pulses) {
    /* Pulso aberto ainda está coletando · menos gente respondeu. */
    const participation = pulse && pulse.endsAt === null ? 0.5 : 0.82;
    const respondents = people.filter(() => random() < participation);
    /* Embaralha · a ordem de chegada não pode agrupar por time, senão linhas
       vizinhas denunciam a área de quem respondeu. */
    for (let index = respondents.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(random() * (index + 1));
      [respondents[index], respondents[swap]] = [respondents[swap], respondents[index]];
    }
    for (const person of respondents) {
      for (const question of seed.questions) {
        const score = drawScore();
        const commentRoll = random();
        const comment =
          commentRoll < 0.68 ? pick(COMMENTS[question.topic][bandFor(score)]) : commentRoll < 0.72 ? '   ' : null;
        counter += 1;
        answers.push({
          id: `${seed.survey.id}-a${counter}`,
          questionId: question.id,
          pulseId: pulse?.id ?? null,
          score,
          comment,
          teamId: person.teamId,
          respondentKey: person.respondentKey,
        });
      }
    }
  }
  return answers;
}

const STORE = new Map(
  SEEDS.map((seed) => [seed.survey.id, { seed, answers: generateAnswers(seed) }]),
);

export interface ScopedSurvey {
  survey: SurveySummary;
  status: SurveyStatus;
  cadence: SurveyCadence;
  startsAt: string;
  questions: NpsQuestion[];
  pulses: SurveyPulse[];
  /** Já recortadas pelo escopo de quem pede e sem nada que identifique o respondente. */
  answers: NpsAnswer[];
  /** A decisão do relatório (e da aba Relatórios) pra quem pede. */
  access: CommentsReportAccess;
}

/**
 * O que o backend faria antes de responder: Admin recebe tudo; Gestor recebe só
 * o escopo da equipe (a lógica de visibilidade padrão do módulo, simplificada aqui
 * pra um time), e a regra de acesso decide com a contagem desse escopo.
 */
export function loadScopedSurvey(surveyId: string, profile: ProfileRole): ScopedSurvey | null {
  const entry = STORE.get(surveyId);
  if (!entry) return null;
  const { seed } = entry;

  const scoped = profile === 'admin' ? entry.answers : entry.answers.filter((answer) => answer.teamId === LEADER_TEAM_ID);
  const access = resolveCommentsReportAccess({
    profile,
    teamVisibilityReleased: seed.survey.teamVisibilityReleased,
    minRespondents: seed.survey.minRespondents,
    scopeRespondentCount: new Set(scoped.map((answer) => answer.respondentKey)).size,
  });

  return {
    survey: seed.survey,
    status: seed.status,
    cadence: seed.cadence,
    startsAt: seed.startsAt,
    questions: seed.questions.map(({ id, title, position }) => ({ id, title, position })),
    pulses: seed.pulses,
    answers: scoped.map(({ id, questionId, pulseId, score, comment }) => ({
      id,
      questionId,
      pulseId,
      score,
      comment,
    })),
    access,
  };
}

/** "GET" da tela da pesquisa · cabeçalho, abas e a decisão da aba Relatórios. */
export function getSurveyDetail(surveyId: string, profile: ProfileRole): SurveyDetailResult {
  const scoped = loadScopedSurvey(surveyId, profile);
  if (!scoped) return { status: 'not-found' };
  if (!canOpenSurveyAdmin(profile)) return { status: 'denied' };
  return {
    status: 'ok',
    detail: {
      survey: scoped.survey,
      status: scoped.status,
      cadence: scoped.cadence,
      startsAt: scoped.startsAt,
      questions: scoped.questions,
      pulses: scoped.pulses,
    },
    reportsAccess: scoped.access,
  };
}

/** Nome da pesquisa pra telas que não carregam a pesquisa inteira ("Meus planos de ação"). */
export function getSurveyName(surveyId: string): string | null {
  return STORE.get(surveyId)?.seed.survey.name ?? null;
}

/**
 * As pesquisas daqui na lista de pesquisas (`/surveys`) · todas ativas. Sem data de
 * fim (coleta contínua), e a data de criação é a de início da coleta.
 */
export function listActiveSurveys(): SurveyListItem[] {
  return SEEDS.map(({ survey, status, startsAt }) => ({
    id: survey.id,
    name: survey.name,
    type: 'enps',
    status,
    createdAt: startsAt,
    period: { startsAt, endsAt: null },
    order: null,
  }));
}

