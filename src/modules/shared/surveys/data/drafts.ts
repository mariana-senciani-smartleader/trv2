/**
 * Store mock das pesquisas em construção · DESCARTA no port.
 *
 * Uma pesquisa por tipo canônico, todas "Em construção", pra exercitar a
 * pré-visualização (card 86ajbnkmd). O conteúdo das abas do construtor não foi
 * portado: cada pesquisa finge estar configurada, e a prévia simula o que o
 * colaborador vê. `respondentView` só existe pros tipos cujo print da visão do
 * colaborador já chegou (hoje, os 7 tipos).
 *
 * Escalas, rótulos e emojis vêm do Smartleader atual (`ResearchScaleSeeder` da
 * api-smartleader). Comentário obrigatório e anonimato são configuração de cada
 * pesquisa · aqui, um caso de cada pra exercitar a prévia.
 *
 * As pesquisas e-NPS ativas (`surveys.ts`) entram na lista no topo e a linha abre
 * Resultados > Plano de ação · atalho do protótipo pra quem valida o card 86ajjn4zq
 * cair direto na lista mais completa (Victor, 13 e 14/10/2026). Não é melhoria do
 * produto: ver `prototypeSurveyListOrder`.
 */
import type { ProfileRole } from '../../../../contexts/ProfileContext';
import { DEFAULT_SURVEY_LIST_SORT, NPS_SCALE, canOpenSurveyAdmin, sortSurveyList } from '../rules';
import { listActiveSurveys } from './surveys';
import type {
  RespondentScaleOption,
  RespondentView,
  SurveyDraft,
  SurveyDraftResult,
  SurveyListItem,
  SurveyListResult,
} from '../types';

/** Rótulo padrão do comentário no modal do Smartleader atual. */
const DEFAULT_COMMENT_LABEL = 'O que levou você a escolher essa opção?';

/** Rótulo padrão do comentário na tela inteira do Smartleader atual (`$t('Comente')`). */
const PLAYER_COMMENT_LABEL = 'Comente';

/**
 * Mínimo de caracteres dos textos · no legado é configuração da conta
 * (`user.min_characters`); 5 é o que aparece no print da Satisfação.
 */
const ACCOUNT_MIN_CHARACTERS = 5;

/**
 * e-NPS (print do Victor, 07/10/2026): nota de 0 a 10 sem emoji, comentário e
 * pesquisa inteira anônima. O print usa o texto do modelo ("[empresa/marca/produto]");
 * aqui a pergunta já vem preenchida, como numa pesquisa configurada. Comentário
 * obrigatório pela extração da Teknisa (nenhuma resposta sem comentário).
 */
const ENPS_VIEW: RespondentView = {
  presentation: 'modal',
  anonymity: 'anonymous',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: null,
  questions: [
    {
      id: 'enps-recommend',
      kind: 'scale',
      style: 'numeric',
      title: 'Em uma escala de 0 a 10, o quanto você recomendaria a empresa para um amigo ou colega?',
      options: NPS_SCALE.map((score) => ({ value: score, label: String(score) })),
      comment: { label: DEFAULT_COMMENT_LABEL, required: true },
    },
  ],
};

/**
 * Pulse/Sentimentos (print do Victor, 07/10/2026): 5 emojis animados com rótulo,
 * comentário opcional e "Enviar Anonimamente" a critério do colaborador.
 */
const PULSE_VIEW: RespondentView = {
  presentation: 'modal',
  anonymity: 'optional',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: null,
  questions: [
    {
      id: 'pulse-feeling',
      kind: 'scale',
      style: 'emoji',
      title: 'Como você está se sentindo essa semana?',
      options: [
        { value: 1, label: 'Muito Triste', emoji: 'loudly-crying' },
        { value: 2, label: 'Triste', emoji: 'worried' },
        { value: 3, label: 'Indiferente', emoji: 'expressionless' },
        { value: 4, label: 'Feliz', emoji: 'smiling-with-smiling-eyes' },
        { value: 5, label: 'Muito Feliz', emoji: 'happy' },
      ],
      comment: { label: DEFAULT_COMMENT_LABEL, required: false },
    },
  ],
};

/** Escala da Psicossocial na ordem do print (concordo primeiro) · valor do seeder. */
const PSYCHOSOCIAL_OPTIONS = [
  { value: 5, label: 'Concordo Totalmente', emoji: 'happy' },
  { value: 4, label: 'Concordo Parcialmente', emoji: 'smiling-with-smiling-eyes' },
  { value: 3, label: 'Neutro', emoji: 'expressionless' },
  { value: 2, label: 'Discordo Parcialmente', emoji: 'worried' },
  { value: 1, label: 'Discordo Totalmente', emoji: 'loudly-crying' },
] satisfies RespondentScaleOption[];

/**
 * Psicossocial (prints do Victor, 07/10/2026): tela inteira com sensibilização,
 * uma questão por vez, emojis e pesquisa inteira anônima (como no modelo do
 * seeder). As 3 questões são a 1ª dimensão do modelo "Pesquisa Psicossocial"
 * (`ResearchTemplateSeeder`, "Demandas Psicológicas e Carga de Trabalho"). Imagem
 * da sensibilização reaproveitada do repo (trilha de bem-estar).
 */
const PSYCHOSOCIAL_VIEW: RespondentView = {
  presentation: 'player',
  anonymity: 'anonymous',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: {
    imageSrc: '/images/trail-bemestar.jpg',
    heading: 'Pesquisa Psicossocial',
    text: 'Esta pesquisa ajuda a empresa a identificar riscos psicossociais no trabalho, como pede a NR-1. Responda com sinceridade: suas respostas são anônimas.',
  },
  questions: [
    'Meu trabalho não exige um esforço mental excessivo frequentemente.',
    'Consigo cumprir as metas e prazos estabelecidos sem sentir pressão excessiva.',
    'Minhas responsabilidades no trabalho estão alinhadas com minhas capacidades.',
  ].map((title, index) => ({
    id: `psychosocial-q${index + 1}`,
    kind: 'scale',
    style: 'emoji',
    title,
    options: PSYCHOSOCIAL_OPTIONS,
    comment: null,
  })),
};

/**
 * Clima (prints do Victor, 07/10/2026): mesma tela inteira da Psicossocial, com as
 * opções em texto, uma por linha. O print tem 5 opções com "Neutro" · a escala padrão
 * do seeder tem 4 (sem Neutro); vale o print. As 3 questões são a 1ª dimensão do
 * modelo "Pesquisa de Clima" (`ResearchTemplateSeeder`, "Engajamento"). Imagem da
 * sensibilização reaproveitada do repo (trilha de comunicação).
 */
const CLIMATE_VIEW: RespondentView = {
  presentation: 'player',
  anonymity: 'anonymous',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: {
    imageSrc: '/images/trail-comunicacao.jpg',
    heading: 'Olá, colaboradores',
    text: 'Queremos ouvir você sobre o dia a dia na empresa. São poucas perguntas, e suas respostas são anônimas.',
  },
  questions: [
    'Eu estou entusiasmado em contribuir para o sucesso da empresa.',
    'Sinto orgulho em trabalhar nesta organização.',
    'Estou disposto a fazer um esforço extra quando necessário.',
  ].map((title, index) => ({
    id: `climate-q${index + 1}`,
    kind: 'scale',
    style: 'text',
    title,
    options: [
      { value: 5, label: 'Concordo Totalmente' },
      { value: 4, label: 'Concordo Parcialmente' },
      { value: 3, label: 'Neutro' },
      { value: 2, label: 'Discordo Parcialmente' },
      { value: 1, label: 'Discordo Totalmente' },
    ],
    comment: null,
  })),
};

/**
 * Satisfação (prints do Victor, 08/10/2026): tela inteira com os 3 motores de resposta
 * do legado · escala de sentimento com emoji (Discordo primeiro, a ordem do seeder),
 * alternativas em texto, cada uma com "Comente" opcional, e resposta aberta
 * obrigatória com o contador de caracteres mínimos. O modelo de Satisfação do seeder
 * vem sem questões: a 1ª é do banco de modelos (`ResearchTemplateSeeder`, Clima); as
 * outras duas substituem o texto de teste do print. Imagem reaproveitada do repo.
 */
const SATISFACTION_VIEW: RespondentView = {
  presentation: 'player',
  anonymity: 'anonymous',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: {
    imageSrc: '/images/trail-pessoas.jpg',
    heading: 'Pesquisa de Satisfação',
    text: 'Queremos entender o quanto você está satisfeito com o seu trabalho hoje. Leva poucos minutos e suas respostas são anônimas.',
  },
  questions: [
    {
      id: 'satisfaction-q1',
      kind: 'scale',
      style: 'emoji',
      title: 'Estou satisfeito com as atividades que realizo.',
      options: [
        { value: 1, label: 'Discordo Totalmente', emoji: 'loudly-crying' },
        { value: 2, label: 'Discordo Parcialmente', emoji: 'worried' },
        { value: 3, label: 'Neutro', emoji: 'expressionless' },
        { value: 4, label: 'Concordo Parcialmente', emoji: 'smiling-with-smiling-eyes' },
        { value: 5, label: 'Concordo Totalmente', emoji: 'happy' },
      ],
      comment: { label: PLAYER_COMMENT_LABEL, required: false },
    },
    {
      id: 'satisfaction-q2',
      kind: 'scale',
      style: 'text',
      title: 'Com que frequência você recebe reconhecimento pelo seu trabalho?',
      options: [
        { value: 4, label: 'Muito frequentemente' },
        { value: 3, label: 'Frequentemente' },
        { value: 2, label: 'Pouco frequente' },
        { value: 1, label: 'Nunca recebo' },
      ],
      comment: { label: PLAYER_COMMENT_LABEL, required: false },
    },
    {
      id: 'satisfaction-q3',
      kind: 'text',
      title: 'O que a empresa poderia fazer para aumentar a sua satisfação no trabalho?',
      required: true,
    },
  ],
};

/**
 * Engajamento (definido pelo Victor em 08/10/2026): mesma tela inteira, com
 * sensibilização e 3 questões de alternativa, sem emoji, de "Concordo Totalmente" a
 * "Discordo Totalmente". Os rótulos intermediários são os da escala de Engajamento do
 * seeder ("Concordo", "Nem concordo, nem discordo", "Discordo"). Imagem reaproveitada
 * do repo (trilha de liderança).
 */
const ENGAGEMENT_VIEW: RespondentView = {
  presentation: 'player',
  anonymity: 'anonymous',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: {
    imageSrc: '/images/trail-lideranca.jpg',
    heading: 'Pesquisa de Engajamento',
    text: 'Queremos entender como você se sente no seu trabalho e o que ajuda você a dar o seu melhor. São 3 perguntas rápidas, e suas respostas são anônimas.',
  },
  questions: [
    'Tenho clareza sobre o que é esperado do meu desempenho neste trabalho.',
    'Disponho dos equipamentos e recursos necessários para realizar minhas tarefas.',
    'Em meu trabalho, consigo aplicar o que tenho de melhor.',
  ].map((title, index) => ({
    id: `engagement-q${index + 1}`,
    kind: 'scale',
    style: 'text',
    title,
    options: [
      { value: 5, label: 'Concordo Totalmente' },
      { value: 4, label: 'Concordo' },
      { value: 3, label: 'Nem concordo, nem discordo' },
      { value: 2, label: 'Discordo' },
      { value: 1, label: 'Discordo Totalmente' },
    ],
    comment: null,
  })),
};

/**
 * Preferência (print do Victor, 08/10/2026): no modal, como Sentimentos e e-NPS, com
 * opções só de texto, comentário opcional e "Enviar Anonimamente". Escolha única, como
 * no legado (`flag_is_multiple: 0` no seeder, e o `ResearchModal` só guarda uma opção),
 * apesar da pergunta no plural. As opções do print são texto de teste ("Chiclete como
 * reconhecimento") · aqui, benefícios plausíveis.
 */
const PREFERENCE_VIEW: RespondentView = {
  presentation: 'modal',
  anonymity: 'optional',
  minCharacters: ACCOUNT_MIN_CHARACTERS,
  intro: null,
  questions: [
    {
      id: 'preference-benefits',
      kind: 'scale',
      style: 'text',
      title: 'Quais os benefícios mais importantes na sua percepção?',
      options: [
        { value: 1, label: 'Day off no aniversário' },
        { value: 2, label: 'Horário flexível' },
        { value: 3, label: 'Auxílio home office' },
        { value: 4, label: 'Plano de saúde para a família' },
        { value: 5, label: 'Vale-cultura' },
      ],
      comment: { label: DEFAULT_COMMENT_LABEL, required: false },
    },
  ],
};

const DRAFTS: SurveyDraft[] = [
  {
    id: 'pulse-sentiments',
    name: 'Pesquisa de Pulse/Sentimentos',
    type: 'pulse',
    status: 'draft',
    createdAt: '2026-10-07',
    period: { startsAt: '2026-10-07', endsAt: null },
    order: null,
    cadence: 'weekly',
    questionCount: 1,
    respondentView: PULSE_VIEW,
  },
  {
    id: 'enps',
    name: 'Pesquisa e-NPS',
    type: 'enps',
    status: 'draft',
    createdAt: '2026-10-06',
    period: { startsAt: '2026-10-08', endsAt: '2026-10-27' },
    order: null,
    cadence: 'monthly',
    questionCount: 1,
    respondentView: ENPS_VIEW,
  },
  {
    id: 'climate',
    name: 'Pesquisa de Clima',
    type: 'climate',
    status: 'draft',
    createdAt: '2026-10-05',
    period: { startsAt: '2026-10-13', endsAt: '2026-11-13' },
    order: null,
    cadence: 'once',
    questionCount: 3,
    respondentView: CLIMATE_VIEW,
  },
  {
    id: 'preference',
    name: 'Pesquisa de Preferência',
    type: 'preference',
    status: 'draft',
    createdAt: '2026-10-03',
    period: { startsAt: '2026-10-14', endsAt: null },
    order: null,
    cadence: 'once',
    questionCount: 1,
    respondentView: PREFERENCE_VIEW,
  },
  {
    id: 'engagement',
    name: 'Pesquisa de Engajamento',
    type: 'engagement',
    status: 'draft',
    createdAt: '2026-10-02',
    period: { startsAt: '2026-10-07', endsAt: null },
    order: null,
    cadence: 'monthly',
    questionCount: 3,
    respondentView: ENGAGEMENT_VIEW,
  },
  {
    id: 'psychosocial',
    name: 'Pesquisa Psicossocial',
    type: 'psychosocial',
    status: 'draft',
    createdAt: '2026-10-01',
    period: { startsAt: '2026-10-20', endsAt: '2026-11-20' },
    order: null,
    cadence: 'once',
    questionCount: 3,
    respondentView: PSYCHOSOCIAL_VIEW,
  },
  {
    id: 'satisfaction',
    name: 'Pesquisa de Satisfação',
    type: 'satisfaction',
    status: 'draft',
    createdAt: '2026-10-01',
    period: { startsAt: '2026-11-03', endsAt: '2026-12-01' },
    order: null,
    cadence: 'once',
    questionCount: 3,
    respondentView: SATISFACTION_VIEW,
  },
];

export function isDraftSurvey(surveyId: string): boolean {
  return DRAFTS.some((draft) => draft.id === surveyId);
}

/** Lista de pesquisas · mesma porta da tela da pesquisa (Admin e Gestor). Ativas + em construção. */
export function getSurveyList(profile: ProfileRole): SurveyListResult {
  if (!canOpenSurveyAdmin(profile)) return { status: 'denied' };
  return {
    status: 'ok',
    items: [
      ...listActiveSurveys(),
      ...DRAFTS.map(({ id, name, type, status, createdAt, period, order }) => ({
        id,
        name,
        type,
        status,
        createdAt,
        period,
        order,
      })),
    ],
  };
}

export function getSurveyDraft(surveyId: string, profile: ProfileRole): SurveyDraftResult {
  const draft = DRAFTS.find((item) => item.id === surveyId);
  if (!draft) return { status: 'not-found' };
  if (!canOpenSurveyAdmin(profile)) return { status: 'denied' };
  return { status: 'ok', draft };
}

/** Abre a lista: a e-NPS 2026, depois as outras ativas. */
const PINNED_SURVEY_ID = 'enps-2026';

/**
 * Ordem da lista sem cabeçalho escolhido · SÓ DO PROTÓTIPO. Põe as e-NPS ativas no
 * topo (a 2026 primeiro) pra quem valida o plano de ação já cair na lista mais
 * completa (Victor, 14/10/2026: "não é uma melhoria"). No produto, a lista segue
 * `DEFAULT_SURVEY_LIST_SORT`, que aqui só desempata dentro de cada grupo.
 */
export function prototypeSurveyListOrder(items: readonly SurveyListItem[]): SurveyListItem[] {
  const group = (item: SurveyListItem): number =>
    item.id === PINNED_SURVEY_ID ? 0 : item.status === 'active' ? 1 : 2;
  /* sort é estável: a ordem de DEFAULT_SURVEY_LIST_SORT fica dentro de cada grupo. */
  return sortSurveyList(items, DEFAULT_SURVEY_LIST_SORT).sort((a, b) => group(a) - group(b));
}
