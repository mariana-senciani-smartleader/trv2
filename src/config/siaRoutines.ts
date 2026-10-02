/**
 * Rotinas da SIA · conteúdo de domínio do produto Smartleader.
 *
 * Igual ao siaSystemSkills: o `@smartleader/ui` traz a infra (estado, UI, card de
 * criação, histórico, persistência) · o catálogo de ações por módulo/role, o
 * executor mock e o scoping de destinatários moram aqui no Nutshell e viajam pelo
 * `<SiaProvider>`. Refinar uma ação = editar este arquivo, zero bump do pacote.
 *
 * Hoje a execução é **mockada** (Executar agora gera um Resultado de exemplo;
 * `nextRunAt` é calculado mas nada roda sozinho). Scheduler real, dados reais dos
 * módulos, entrega por email e parsing por LLM ficam pro backend.
 */

import type {
  SiaRoutine,
  SiaRoutineAction,
  SiaRoutineResult,
  SiaRoutineResultKind,
  SiaRoutineRecipientKind,
  SiaReportTable,
  SiaReportBlock,
} from '@smartleader/ui';
import { SIA_CUSTOM_ROUTINE_ACTION_ID } from '@smartleader/ui';
import type { ProfileRole } from '../contexts/ProfileContext';

/* Catálogo por role · admin (RH/C-level) opera no nível da empresa, líder no
   nível do time, colaborador só no individual. Cada ação aponta pra um módulo
   (mesmo id da navegação) e declara o tipo de Resultado que produz. */
const ADMIN_ACTIONS: readonly SiaRoutineAction[] = [
  {
    id: 'admin-okr-report',
    moduleId: 'metas',
    label: 'Relatório de progresso dos OKRs',
    description: 'Compila o avanço dos OKRs da empresa e destaca o que está em risco.',
    resultKind: 'report',
    keywords: ['okr', 'okrs', 'metas', 'progresso', 'relatório', 'relatorio', 'diretoria'],
  },
  {
    id: 'admin-climate-summary',
    moduleId: 'pesquisas',
    label: 'Resumo do clima organizacional',
    description: 'Resume eNPS e engajamento da empresa e aponta tendências por área.',
    resultKind: 'summary',
    keywords: ['clima', 'pesquisa', 'pesquisas', 'enps', 'engajamento', 'organizacional'],
  },
  {
    id: 'admin-perf-cycles',
    moduleId: 'desempenho',
    label: 'Ciclos de avaliação pendentes',
    description: 'Lista os ciclos de avaliação em aberto e quem ainda não concluiu.',
    resultKind: 'list',
    keywords: ['avaliação', 'avaliacao', 'desempenho', 'ciclo', 'ciclos', 'pendente', 'pendentes'],
  },
  {
    id: 'admin-recruiting-funnel',
    moduleId: 'recrutamento',
    label: 'Funil de recrutamento da semana',
    description: 'Mostra vagas abertas, candidatos por etapa e gargalos do processo.',
    resultKind: 'report',
    keywords: ['recrutamento', 'vaga', 'vagas', 'candidato', 'candidatos', 'funil', 'seleção'],
  },
  {
    id: 'admin-stale-pdi',
    moduleId: 'pdi',
    label: 'PDIs sem atualização há 30 dias',
    description: 'Identifica planos de desenvolvimento parados pra cobrança proativa.',
    resultKind: 'list',
    keywords: ['pdi', 'pdis', 'desenvolvimento', 'atualização', 'atualizacao', 'parado'],
  },
  {
    id: 'admin-mandatory-training-pending',
    moduleId: 'treinamento',
    label: 'Pendentes de treinamento obrigatório',
    description:
      'Relatório das pessoas que ainda não concluíram treinamentos obrigatórios · por área, prazo e atraso.',
    resultKind: 'report',
    keywords: [
      'treinamento',
      'treinamentos',
      'obrigatório',
      'obrigatorio',
      'obrigatórios',
      'pendente',
      'pendentes',
      'conclusão',
      'conclusao',
      'compliance',
    ],
  },
];

const LEADER_ACTIONS: readonly SiaRoutineAction[] = [
  {
    id: 'leader-late-goals',
    moduleId: 'metas',
    label: 'Metas atrasadas do time',
    description: 'Lista as metas do seu time fora do prazo e quem é responsável.',
    resultKind: 'list',
    keywords: ['metas', 'meta', 'atrasada', 'atrasadas', 'time', 'okr', 'prazo'],
  },
  {
    id: 'leader-feedback-nudge',
    moduleId: 'feedback',
    label: 'Lembrete de feedbacks pendentes',
    description: 'Avisa você sobre feedbacks combinados que ainda não foram dados.',
    resultKind: 'nudge',
    keywords: ['feedback', 'feedbacks', 'pendente', 'pendentes', 'lembrete', 'cobrança'],
  },
  {
    id: 'leader-oneonone-summary',
    moduleId: 'desempenho',
    label: 'Resumo das 1:1s da semana',
    description: 'Junta os pontos das suas reuniões 1:1 e os combinados pendentes.',
    resultKind: 'summary',
    keywords: ['1:1', 'one-on-one', 'reunião', 'reuniao', 'reuniões', 'individual'],
  },
  {
    id: 'leader-team-climate',
    moduleId: 'pesquisas',
    label: 'Clima do meu time',
    description: 'Resume como anda o clima e o engajamento da sua equipe.',
    resultKind: 'summary',
    keywords: ['clima', 'time', 'equipe', 'pesquisa', 'enps', 'engajamento'],
  },
  {
    id: 'leader-team-pdi',
    moduleId: 'pdi',
    label: 'PDIs do time pra revisar',
    description: 'Lista os planos da equipe que precisam de revisão neste ciclo.',
    resultKind: 'list',
    keywords: ['pdi', 'pdis', 'time', 'equipe', 'revisar', 'revisão', 'desenvolvimento'],
  },
];

const COLLABORATOR_ACTIONS: readonly SiaRoutineAction[] = [
  {
    id: 'collab-goal-nudge',
    moduleId: 'metas',
    label: 'Lembrete de atualizar minhas metas',
    description: 'Te lembra de registrar o progresso das suas metas no dia certo.',
    resultKind: 'nudge',
    keywords: ['metas', 'meta', 'atualizar', 'progresso', 'lembrete', 'registrar'],
  },
  {
    id: 'collab-pdi-next',
    moduleId: 'pdi',
    label: 'Próximas ações do meu PDI',
    description: 'Mostra as próximas ações de desenvolvimento do seu plano.',
    resultKind: 'list',
    keywords: ['pdi', 'desenvolvimento', 'ação', 'ações', 'acoes', 'plano', 'carreira'],
  },
  {
    id: 'collab-training-pending',
    moduleId: 'treinamento',
    label: 'Treinamentos pendentes',
    description: 'Lista os treinamentos e cursos que ainda faltam concluir.',
    resultKind: 'list',
    keywords: ['treinamento', 'treinamentos', 'curso', 'cursos', 'pendente', 'concluir'],
  },
  {
    id: 'collab-ask-feedback',
    moduleId: 'feedback',
    label: 'Lembrete de pedir feedback',
    description: 'Te incentiva a pedir feedback pra liderança e pares com frequência.',
    resultKind: 'nudge',
    keywords: ['feedback', 'pedir', 'solicitar', 'lembrete', 'liderança', 'pares'],
  },
];

const CATALOG_BY_ROLE: Readonly<Record<ProfileRole, readonly SiaRoutineAction[]>> = {
  // Superadmin é uma conta interna · vê o catálogo de admin.
  superadmin: ADMIN_ACTIONS,
  admin: ADMIN_ACTIONS,
  /* Administrador comum · mesmo catálogo do Admin. A diferença dele é de ESCOPO DE
     DADO (só a própria unidade), não de repertório de ações. */
  'admin-unit': ADMIN_ACTIONS,
  leader: LEADER_ACTIONS,
  collaborator: COLLABORATOR_ACTIONS,
};

/** Catálogo de ações de rotina disponível pra um role. */
export function routineCatalogForRole(role: ProfileRole): readonly SiaRoutineAction[] {
  return CATALOG_BY_ROLE[role] ?? COLLABORATOR_ACTIONS;
}

/** Destinatários que cada role pode escolher · scoping gentil de alcance. */
export function recipientOptionsForRole(role: ProfileRole): readonly SiaRoutineRecipientKind[] {
  switch (role) {
    case 'superadmin':
    case 'admin':
      return ['me', 'team', 'company', 'emails'];
    case 'leader':
      return ['me', 'team', 'emails'];
    case 'collaborator':
    default:
      return ['me', 'emails'];
  }
}

/* Lookup actionId → resultKind cobrindo todos os roles · o executor recebe só a
   rotina (que guarda actionId), então precisamos resolver o tipo de Resultado. */
const RESULT_KIND_BY_ACTION: Readonly<Record<string, SiaRoutineResultKind>> = [
  ...ADMIN_ACTIONS,
  ...LEADER_ACTIONS,
  ...COLLABORATOR_ACTIONS,
].reduce<Record<string, SiaRoutineResultKind>>((acc, action) => {
  acc[action.id] = action.resultKind;
  return acc;
}, {});

function reportBody(routine: SiaRoutine): string {
  return [
    `## ${routine.name}`,
    '',
    'Período: últimos 30 dias · gerado automaticamente pela SIA.',
  ].join('\n');
}

/* Relatório visual em blocos · texto + métricas + gráficos + tabela interna. */
function reportBlocks(routine: SiaRoutine): SiaReportBlock[] {
  return [
    {
      type: 'text',
      markdown: `Visão consolidada de **${routine.name}** · últimos 30 dias. A SIA cruzou os dados do módulo e destacou o que precisa de atenção.`,
    },
    {
      type: 'metrics',
      items: [
        { label: 'No prazo', value: '18', hint: '+3 vs. mês anterior', tone: 'success' },
        { label: 'Em risco', value: '5', hint: '-1', tone: 'warning' },
        { label: 'Atrasados', value: '3', hint: '+1', tone: 'error' },
        { label: 'Concluídos', value: '12', hint: '+4', tone: 'default' },
      ],
    },
    {
      type: 'pie',
      title: 'Distribuição por status',
      slices: [
        { label: 'No prazo', value: 18, color: '#17b26a' },
        { label: 'Em risco', value: 5, color: '#f79009' },
        { label: 'Atrasados', value: 3, color: '#d92d20' },
        { label: 'Concluídos', value: 12, color: '#2e90fa' },
      ],
    },
    {
      type: 'bars',
      title: 'Progresso por área (%)',
      data: [
        { label: 'Comercial', value: 82 },
        { label: 'Produto', value: 74 },
        { label: 'Tecnologia', value: 68 },
        { label: 'CS', value: 61 },
        { label: 'RH', value: 55 },
      ],
    },
    {
      type: 'text',
      markdown: [
        '### Itens que pedem atenção',
        '',
        '| Item | Responsável | Status |',
        '| --- | --- | --- |',
        '| Reduzir churn em 15% | Comercial | Em risco |',
        '| Lançar onboarding v2 | Produto | No prazo |',
        '| Migrar billing | Tecnologia | Atrasado |',
        '',
        '**Destaque:** 2 itens passaram para "em risco" esta semana · vale uma conversa rápida.',
        '',
        '_Relatório de exemplo. Com o backend conectado, os números virão dos dados reais do módulo._',
      ].join('\n'),
    },
  ];
}

function summaryBody(routine: SiaRoutine): string {
  return [
    `## ${routine.name}`,
    '',
    'Resumo em 3 pontos:',
    '',
    '1. **Tendência positiva** · engajamento subiu 4 pontos desde a última medição.',
    '2. **Atenção** · uma área concentra a maior parte das respostas neutras.',
    '3. **Ação sugerida** · abrir uma conversa de clima com o time afetado.',
    '',
    '_Resultado de exemplo · os números reais virão dos dados do módulo._',
  ].join('\n');
}

function listBody(routine: SiaRoutine): string {
  return [
    `## ${routine.name}`,
    '',
    '- **Ana Souza** · pendente há 6 dias',
    '- **Carlos Lima** · pendente há 3 dias',
    '- **Marina Reis** · vence amanhã',
    '',
    '3 itens precisam de atenção. Quer que eu envie um lembrete pra cada responsável?',
    '',
    '_Lista de exemplo · com o backend conectado, virá dos dados reais._',
  ].join('\n');
}

function nudgeBody(routine: SiaRoutine): string {
  return [
    `Pronto · enviei o lembrete de **"${routine.name}"**.`,
    '',
    'Aviso disparado pros destinatários configurados. Quando houver retorno, te aviso por aqui.',
    '',
    '_Envio de exemplo · a entrega real (notificação/email) chega com o backend._',
  ].join('\n');
}

/* --- Relatório rico em tabela · "Pendentes de treinamento obrigatório" ------
 * 50 registros (5 páginas × 10) · pessoa (avatar+cargo) + área + treinamento +
 * prazo + atraso + status. Mock determinístico (cicla sobre listas). */
/* Fotos do pack do DS (copiadas pra public/assets/avatars/ do Nutshell). */
const PEOPLE: ReadonlyArray<readonly [string, string, string]> = [
  ['Ana Souza', 'Analista de RH', 'sienna-hewitt'],
  ['Carlos Lima', 'Engenheiro de Software', 'ammar-foley'],
  ['Marina Reis', 'Designer de Produto', 'amelie-laurent'],
  ['Bruno Alves', 'Gerente Comercial', 'nikolas-gibbons'],
  ['Patrícia Gomes', 'Coordenadora de CS', 'rene-wells'],
  ['Rafael Costa', 'Analista Financeiro', 'elijah-johnson'],
  ['Juliana Dias', 'Tech Lead', 'andi-lane'],
  ['Felipe Moraes', 'SDR', 'archie-young'],
  ['Camila Rocha', 'Product Manager', 'katherine-moss'],
  ['Diego Martins', 'Analista de Dados', 'nikolas-gibbons'],
  ['Letícia Barros', 'Recrutadora', 'mia-ward'],
  ['Thiago Nunes', 'DevOps', 'ammar-foley'],
  ['Beatriz Pinto', 'UX Researcher', 'aysha-becker'],
  ['Gustavo Faria', 'Account Executive', 'archie-young'],
  ['Larissa Melo', 'Analista de Marketing', 'ava-wright'],
];
const DEPARTMENTS = ['Tecnologia', 'Comercial', 'RH', 'Produto', 'Financeiro', 'CS', 'Marketing'];
const COURSES = [
  'Segurança da Informação (LGPD)',
  'Código de Conduta e Ética',
  'NR-1 · Riscos Psicossociais',
  'Prevenção ao Assédio',
  'Compliance Anticorrupção',
  'Saúde e Segurança no Trabalho',
];

function mandatoryTrainingTable(): SiaReportTable {
  const rows = Array.from({ length: 50 }, (_, i) => {
    const [name, role, photo] = PEOPLE[i % PEOPLE.length];
    const overdue = (i * 7) % 41; // 0..40 dias
    const dueDay = ((i * 3) % 28) + 1;
    const status =
      overdue > 20
        ? { value: 'Crítico', color: 'error' as const }
        : overdue > 0
          ? { value: 'Atrasado', color: 'warning' as const }
          : { value: 'No prazo', color: 'success' as const };
    return {
      person: { type: 'person' as const, name, supporting: role, src: `/assets/avatars/${photo}.jpg` },
      dept: { type: 'text' as const, value: DEPARTMENTS[i % DEPARTMENTS.length] },
      course: { type: 'text' as const, value: COURSES[i % COURSES.length] },
      due: { type: 'text' as const, value: `${String(dueDay).padStart(2, '0')}/07/2026`, muted: true },
      overdue: {
        type: 'tag' as const,
        value: overdue === 0 ? 'No prazo' : `${overdue}d`,
        color: overdue > 20 ? ('error' as const) : overdue > 0 ? ('warning' as const) : ('gray' as const),
      },
      status: { type: 'tag' as const, ...status },
    };
  });
  return {
    columns: [
      { key: 'person', header: 'Pessoa', width: '240px' },
      { key: 'dept', header: 'Área' },
      { key: 'course', header: 'Treinamento' },
      { key: 'due', header: 'Prazo' },
      { key: 'overdue', header: 'Atraso', align: 'center' },
      { key: 'status', header: 'Status' },
    ],
    rows,
    pageSize: 10,
  };
}

const KIND_TITLE: Record<SiaRoutineResultKind, string> = {
  report: 'Relatório gerado',
  summary: 'Resumo pronto',
  list: 'Resultado da rotina',
  nudge: 'Aviso enviado',
  log: 'Ação realizada',
};

/**
 * Executor mock · roda quando o usuário clica "Executar agora". Gera um Resultado
 * de exemplo conforme o tipo da ação. Substituível pelo executor real do backend.
 */
/* Simula uma falha na 1ª execução da sessão · demonstra o fluxo de erro +
   reexecução. Depois disso, tudo executa normalmente. Reseta no reload. */
let firstExecutionHandled = false;

export function mockExecuteRoutine(routine: SiaRoutine): SiaRoutineResult {
  if (!firstExecutionHandled) {
    firstExecutionHandled = true;
    throw new Error('Falha temporária ao acessar os dados do módulo. Tente reexecutar.');
  }

  const kind: SiaRoutineResultKind = RESULT_KIND_BY_ACTION[routine.actionId] ?? 'summary';
  const createdAt = Date.now();

  // Tarefa personalizada · prompt livre. Mock ecoa o pedido + nota de otimização.
  if (routine.actionId === SIA_CUSTOM_ROUTINE_ACTION_ID) {
    const prompt = routine.customPrompt?.trim() || routine.description;
    return {
      kind: 'summary',
      title: 'Tarefa personalizada executada',
      body: [
        '## O que você pediu',
        '',
        `> ${prompt}`,
        '',
        '## Prompt otimizado (oficial)',
        '',
        'A SIA reescreveu seu pedido num prompt estruturado, respeitando seus acessos e a LGPD, e executou apenas sobre dados permitidos.',
        '',
        '**Resultado de exemplo** · com o backend conectado, virá o conteúdo real (dados, relatório ou aviso) conforme o que você pediu.',
        '',
        '_Tarefas personalizadas consomem mais créditos por serem mais amplas._',
      ].join('\n'),
      createdAt,
    };
  }

  // Relatório rico em tabela · pendentes de treinamento obrigatório.
  if (routine.actionId === 'admin-mandatory-training-pending') {
    return {
      kind: 'report',
      title: 'Pendentes de treinamento obrigatório',
      body: '50 pessoas com treinamentos obrigatórios em aberto · ordenado por atraso.',
      table: mandatoryTrainingTable(),
      createdAt,
    };
  }

  let body: string;
  switch (kind) {
    case 'report':
      body = reportBody(routine);
      break;
    case 'summary':
      body = summaryBody(routine);
      break;
    case 'list':
      body = listBody(routine);
      break;
    case 'nudge':
      body = nudgeBody(routine);
      break;
    case 'log':
    default:
      body = `Rotina **"${routine.name}"** executada com sucesso.`;
      break;
  }
  // Relatório markdown vira relatório visual em blocos (texto + métricas + gráficos).
  const blocks = kind === 'report' ? reportBlocks(routine) : undefined;
  return { kind, title: KIND_TITLE[kind], body, blocks, createdAt };
}
