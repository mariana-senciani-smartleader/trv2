/**
 * Mock da importação em massa · protótipo sem backend.
 *
 * O template real (`public/templates/Template_Metas_SmartLeader.xlsx`) tem a
 * aba "Metas" com a orientação de preenchimento na linha 1, header na linha 2 e
 * 42 colunas; os domínios das colunas de opção estão nas listas suspensas. Os
 * motivos abaixo são os que essas colunas realmente produzem, pra
 * o resultado não parecer inventado numa demo com o PO.
 *
 * VOLUME REAL · o grupo de soma de pesos é gerado com dezenas de linhas de
 * propósito. É o ponto da feature: uma única causa (o peso de um responsável não
 * fechar 100%) derruba TODAS as metas dele de uma vez, e é isso que torna a
 * lista plana inutilizável e o agrupamento obrigatório. Um mock com 5 linhas
 * esconderia justamente o problema que o desenho resolve.
 *
 * Os contadores são sempre derivados das linhas existentes, nunca digitados ·
 * assim os números do resumo e o detalhamento não podem divergir.
 *
 * ROTAÇÃO DE CENÁRIO · a task exige cobrir as três variações do resultado mais
 * a falha de processamento, e um protótipo precisa conseguir mostrar todas sem
 * UI extra de debug. Cada tentativa na mesma sessão avança um cenário:
 *
 *   1ª · resultado parcial      (137 criadas + 56 com erro + 7 já existiam)
 *   2ª · tudo criado            (200 criadas, sem detalhamento)
 *   3ª · nada criado            (0 criadas, 193 com erro, 7 já existiam)
 *   4ª · processamento interrompido
 *   5ª · volta pro parcial ...
 *
 * "Enviar outro arquivo" no rodapé do resultado é o que caminha entre elas. A
 * falha de arquivo ilegível não entra na rotação · ela dispara de verdade, pela
 * validação de extensão (basta escolher um .pdf).
 */
import type {
  GoalListTarget,
  ImportFailure,
  ImportIssueGroup,
  ImportIssueRow,
  ImportSummary,
} from './types';

/** Planilha modelo servida de `public/` · arquivo estático por ora.
 *  PENDENTE COM O BACKEND: se o template passar a ser gerado por cliente (com
 *  responsáveis e objetivos daquele contrato já nos dropdowns), isto vira uma
 *  chamada com estado de carregando e ataca a causa dos erros de domínio. */
export const TEMPLATE_PATH = '/templates/Template_Metas_SmartLeader.xlsx';
export const TEMPLATE_FILENAME = 'Template_Metas_SmartLeader.xlsx';

/** Lista de destino · no sistema real vem da lista de onde o modal foi aberto. */
export const GOAL_LIST_TARGET: GoalListTarget = {
  id: 'list-2026-atlantica-barra',
  name: 'Metas 2026',
  scope: 'Hotel Atlântica Barra',
};

/** Total de linhas de dados do arquivo simulado · o header do template está na
 *  linha 2, então os dados vão da linha 3 à 202. */
export const MOCK_TOTAL_ROWS = 200;

/** Primeira linha de dados da planilha. */
const FIRST_DATA_LINE = 3;

/* Descrições plausíveis de meta hoteleira · cicladas pra gerar volume sem
   inventar texto novo a cada linha. */
const GOAL_DESCRIPTIONS = [
  'Receita de hospedagem',
  'Taxa de ocupação',
  'Diária média (ADR)',
  'RevPAR',
  'Receita de eventos',
  'Receita de A&B',
  'NPS do hóspede',
  'Tempo médio de check-in',
  'Custo por quarto ocupado',
  'Novos contratos corporativos',
  'Reclamações resolvidas em 24h',
  'Consumo de energia por diária',
];

const describe = (index: number) => GOAL_DESCRIPTIONS[index % GOAL_DESCRIPTIONS.length];

/* --- Grupos de problema ---------------------------------------------------- */

/**
 * Coluna P (Peso) · a validação olha SÓ o arquivo, então a carga de um
 * responsável precisa conter todas as metas dele somando 100%. Dois responsáveis
 * mal preenchidos invalidam todas as linhas deles, e é assim que uma causa vira
 * dezenas de itens.
 */
function buildWeightSumGroup(rowCount: number, startLine: number): ImportIssueGroup {
  const owners = [
    { name: 'João Vendas', sum: 80 },
    { name: 'Ana Comercial', sum: 140 },
  ];
  /* Blocos contíguos por responsável, não alternado linha a linha · numa
     planilha de verdade as metas de uma pessoa ficam juntas, e alternar deixa a
     demo com cara de dado falso. */
  const half = Math.ceil(rowCount / 2);
  const rows: ImportIssueRow[] = Array.from({ length: rowCount }, (_, i) => {
    const owner = i < half ? owners[0] : owners[1];
    return {
      line: startLine + i,
      description: describe(i),
      owner: owner.name,
      detail: `Peso desta meta somado aos demais dá ${owner.sum}%`,
    };
  });
  return {
    id: 'weight-sum',
    outcome: 'error',
    reason: 'Soma dos pesos do responsável diferente de 100%',
    context: 'João Vendas (80%) e Ana Comercial (140%)',
    rows,
  };
}

/* Coluna E (Responsável) · precisa casar com um colaborador ativo do cadastro. */
const OWNER_GROUP: ImportIssueGroup = {
  id: 'owner-not-found',
  outcome: 'error',
  reason: 'Responsável não encontrado',
  rows: [
    { line: 96, description: 'NPS do hóspede', owner: 'Carla Miranda', detail: 'Nome não consta na lista de responsáveis' },
    { line: 97, description: 'Tempo médio de check-in', owner: 'C. Miranda', detail: 'Nome não consta na lista de responsáveis' },
    { line: 98, description: 'Reclamações no Booking', owner: 'Carla M.', detail: 'Nome não consta na lista de responsáveis' },
    { line: 99, description: 'Satisfação do hóspede', detail: 'Coluna Responsável vazia' },
    { line: 100, description: 'Avaliação no TripAdvisor', detail: 'Coluna Responsável vazia' },
  ],
};

/* Colunas O, W e X · o range tem que andar no mesmo sentido do "Melhor-se". */
const RANGE_GROUP: ImportIssueGroup = {
  id: 'range-direction',
  outcome: 'error',
  reason: 'Range incoerente com o "Melhor-se"',
  rows: [
    { line: 112, description: 'Custo por quarto ocupado', owner: 'Marcos Operações', detail: 'Melhor-se "Reduzir" com Range Min 120 maior que o Range Max 90' },
    { line: 113, description: 'Consumo de energia por diária', owner: 'Marcos Operações', detail: 'Melhor-se "Reduzir" com Range Min 500 maior que o Range Max 400' },
  ],
};

/* Colunas F, G, K, L, T, AC e AD · valores fora dos dropdowns da aba "Lista". */
const DOMAIN_GROUP: ImportIssueGroup = {
  id: 'list-domain',
  outcome: 'error',
  reason: 'Valor fora do domínio da lista',
  rows: [
    { line: 128, description: 'Treinamentos concluídos', owner: 'Paula RH', detail: 'Unidade de medida "Percentual" · use %, R$, Unidades, US$, Data ou Lista' },
    { line: 129, description: 'Avaliação de limpeza', owner: 'Sonia Governança', detail: 'Tipo Meta "Tática" · use Estratégica ou Pontual' },
    { line: 130, description: 'Auditoria de segurança', owner: 'Rui Segurança', detail: 'Método de Cálculo "Média" · use Padrão ou Pelo último valor' },
  ],
};

/* Colunas A e B · no v1 a meta pai precisa estar no MESMO arquivo. É a fonte de
   erro mais provável e não aparece na tela · daí a orientação no modal. */
const HIERARCHY_GROUP: ImportIssueGroup = {
  id: 'parent-missing',
  outcome: 'error',
  reason: 'ID_PAI sem meta correspondente no arquivo',
  rows: [
    { line: 141, description: 'Receita de A&B por unidade', owner: 'Ana Comercial', detail: 'ID_PAI 90 não existe na coluna ID deste arquivo' },
    { line: 142, description: 'Ticket médio do restaurante', owner: 'Ana Comercial', detail: 'ID_PAI 90 não existe na coluna ID deste arquivo' },
  ],
};

/* NÃO é erro · a linha foi ignorada de propósito. Tratamento neutro. */
const DUPLICATE_GROUP: ImportIssueGroup = {
  id: 'already-exists',
  outcome: 'duplicate',
  reason: 'Meta já existe na lista',
  rows: [
    { line: 152, description: 'Receita de hospedagem', owner: 'João Vendas', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 153, description: 'Taxa de ocupação', owner: 'João Vendas', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 154, description: 'RevPAR', owner: 'Ana Comercial', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 155, description: 'Diária média (ADR)', owner: 'João Vendas', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 156, description: 'Receita de eventos', owner: 'Ana Comercial', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 157, description: 'NPS do hóspede', owner: 'Carlos Recepção', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
    { line: 158, description: 'Receita de A&B', owner: 'Ana Comercial', detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada' },
  ],
};

/** Grupos de erro que não variam entre cenários · 12 linhas somadas. */
const FIXED_ERROR_GROUPS = [OWNER_GROUP, RANGE_GROUP, DOMAIN_GROUP, HIERARCHY_GROUP];

const countRows = (groups: ImportIssueGroup[], outcome: 'error' | 'duplicate') =>
  groups
    .filter((g) => g.outcome === outcome)
    .reduce((total, g) => total + g.rows.length, 0);

/** Monta o resumo derivando os contadores dos grupos. */
function buildSummary(created: number, groups: ImportIssueGroup[], seq: number): ImportSummary {
  const failed = countRows(groups, 'error');
  const duplicated = countRows(groups, 'duplicate');
  return {
    created,
    failed,
    duplicated,
    totalRows: created + failed + duplicated,
    finishedAt: new Date().toISOString(),
    importId: `imp-${String(seq).padStart(4, '0')}`,
    groups,
  };
}

/**
 * Cenário onde parte das linhas entra · o grupo de pesos é dimensionado pra
 * fechar exatamente as 200 linhas do arquivo junto com os grupos fixos.
 */
function buildScenario(created: number, seq: number): ImportSummary {
  const fixedErrors = countRows(FIXED_ERROR_GROUPS, 'error');
  const duplicates = DUPLICATE_GROUP.rows.length;
  const weightSumRows = MOCK_TOTAL_ROWS - created - fixedErrors - duplicates;
  const groups: ImportIssueGroup[] = [
    buildWeightSumGroup(weightSumRows, FIRST_DATA_LINE),
    ...FIXED_ERROR_GROUPS,
    DUPLICATE_GROUP,
  ];
  return buildSummary(created, groups, seq);
}

/* --- Cenários de demonstração (dropdown do resultado) ---------------------- */

/** Grupo de "já existe" dimensionado · pro cenário "só existiam". */
function buildDuplicateOnlyGroup(rowCount: number, startLine: number): ImportIssueGroup {
  const owners = ['João Vendas', 'Ana Comercial', 'Marcos Operações', 'Paula RH'];
  return {
    id: 'already-exists',
    outcome: 'duplicate',
    reason: 'Meta já existe na lista',
    rows: Array.from({ length: rowCount }, (_, i) => ({
      line: startLine + i,
      description: describe(i),
      owner: owners[i % owners.length],
      detail: 'Mesma descrição, responsável e ano de uma meta já cadastrada',
    })),
  };
}

/** Grupo de linhas CRIADAS · pro cenário "tudo criado", a tabela lista o que
 *  subiu, com badge verde (sem erro). */
function buildCreatedGroup(count: number, startLine: number): ImportIssueGroup {
  const owners = ['João Vendas', 'Ana Comercial', 'Marcos Operações', 'Paula RH', 'Sonia Governança'];
  return {
    id: 'created',
    outcome: 'created',
    reason: 'Criada com sucesso',
    rows: Array.from({ length: count }, (_, i) => ({
      line: startLine + i,
      description: describe(i),
      owner: owners[i % owners.length],
      detail: 'Meta criada na lista de destino',
    })),
  };
}

/** Estados que o dropdown do resultado permite pré-visualizar. */
export type ResultScenario = 'created' | 'mixed' | 'existing';

export const RESULT_SCENARIO_OPTIONS: { value: ResultScenario; label: string }[] = [
  { value: 'created', label: 'Apenas linhas criadas' },
  { value: 'mixed', label: 'Linhas mistas (criadas, com erro e já existentes)' },
  { value: 'existing', label: 'Apenas linhas que já existiam' },
];

/** Resumo de um cenário de demonstração · sempre fecha as 200 linhas. */
export function buildScenarioSummary(kind: ResultScenario, seq: number): ImportSummary {
  if (kind === 'created') {
    /* Tudo criado · a tabela lista as linhas que subiram (badge verde). */
    return buildSummary(MOCK_TOTAL_ROWS, [buildCreatedGroup(MOCK_TOTAL_ROWS, FIRST_DATA_LINE)], seq);
  }
  if (kind === 'existing') {
    return buildSummary(0, [buildDuplicateOnlyGroup(MOCK_TOTAL_ROWS, FIRST_DATA_LINE)], seq);
  }
  return buildScenario(137, seq);
}

/** Mapeia um resumo real pro cenário mais próximo · escolhe a opção inicial do
 *  dropdown a partir do que a importação de fato produziu. */
export function scenarioOf(summary: ImportSummary): ResultScenario {
  if (summary.failed === 0 && summary.duplicated === 0) return 'created';
  if (summary.created === 0 && summary.failed === 0) return 'existing';
  return 'mixed';
}

export type MockOutcome =
  | { kind: 'summary'; summary: ImportSummary }
  | { kind: 'failure'; failure: ImportFailure };

/** Cenário da enésima tentativa (1-based) · ver a rotação no topo do arquivo. */
export function buildMockOutcome(attempt: number): MockOutcome {
  const slot = (attempt - 1) % 4;

  /* Parcial · 137 criadas, 56 com erro (44 só de peso), 7 já existiam. */
  if (slot === 0) {
    return { kind: 'summary', summary: buildScenario(137, attempt) };
  }
  /* Tudo criado · a tabela lista as linhas que subiram (badge verde). */
  if (slot === 1) {
    return { kind: 'summary', summary: buildScenarioSummary('created', attempt) };
  }
  /* Nada criado · 193 com erro (181 só de peso), 7 já existiam. */
  if (slot === 2) {
    return { kind: 'summary', summary: buildScenario(0, attempt) };
  }
  return { kind: 'failure', failure: { kind: 'interrupted', createdBeforeStop: 87 } };
}

/* --- A COMBINAR COM O BACKEND ---------------------------------------------
 * 1. Teto de tamanho (MB) e de linhas por carga · hoje o front não avisa nada
 *    antes do envio, e a pessoa descobre o limite depois de esperar.
 * 2. Progresso por linha durante o processamento · se a API expuser, a barra
 *    vira determinada ("X de N linhas"); hoje o mock simula os dois.
 * 3. Formato do relatório .csv de erros · hoje é gerado no cliente a partir dos
 *    grupos. Se o backend gerar, troca por um endpoint.
 * 4. Template fixo ou gerado por cliente · ver `TEMPLATE_PATH`.
 * 5. Processamento síncrono ou assíncrono · ver o `TODO` em `useBulkImport.ts`.
 * 6. Em `interrupted`, se o backend sabe quantas linhas entraram antes da queda
 *    (`createdBeforeStop`). Sem isso, a mensagem vira qualitativa.
 * 7. Formato do `importId` · alimenta a Fase 2 (filtro "Metas Importadas").
 * 8. Se o agrupamento por motivo vem do backend ou é montado no front · hoje o
 *    tipo `ImportIssueGroup` assume que vem pronto, agrupado.
 */
