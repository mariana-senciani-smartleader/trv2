/**
 * Skills "system" do Smartleader · conteúdo de domínio do produto.
 *
 * Diferença pacote vs produto · @smartleader/ui é design system (infra de UI da SIA ·
 * modal, slash menu, persistência, voice mode, KB). As 5 skills abaixo (Pulse, PDI,
 * Clima, Feedback, NR-1) são **dados do produto Smartleader** · ficam aqui no
 * Nutshell, viajam via prop `systemSkills` do `<SiaProvider>`. Refinar uma skill =
 * editar este arquivo + deploy do Nutshell · zero bump do pacote.
 *
 * Outros consumers futuros (ex MeuSmartleader pra clientes diretos) podem montar
 * suas próprias skills com conteúdo próprio sem mexer no pacote.
 */

import type { SiaSkill, SiaSkillId } from '@smartleader/ui';

const id = (s: string) => s as SiaSkillId;

const PULSE_DETAILS = [
  '## O que essa skill faz',
  '',
  'A **Pesquisas Pulse** te ajuda a criar, rodar e interpretar pesquisas curtas de clima e engajamento. Ela conhece os modelos clássicos (eNPS, satisfação, pulse semanal) e o que faz sentido pra cada momento da empresa.',
  '',
  '## Quando ativar',
  '',
  '- Quando você quer **medir o clima** do time ou da empresa em pouco tempo',
  '- Quando precisa **comparar** dois momentos ou duas equipes',
  '- Quando quer **interpretar** uma pesquisa que já rodou',
  '- Quando está pensando em **frequência** ideal pra não causar fadiga',
  '',
  '## Como ela responde',
  '',
  '1. Pergunta o **objetivo** antes de propor o instrumento',
  '2. Sugere o **menor número de perguntas** possível pra responder a dúvida',
  '3. Mostra **comparativos** quando há histórico disponível',
  '4. Aponta **alertas** e correlações entre dimensões',
  '',
  '## Exemplos de prompt',
  '',
  '- "Crie um Pulse de bem-estar pra esta semana"',
  '- "Resuma a última pesquisa em 3 pontos"',
  '- "Qual a frequência ideal pra meu time de 12 pessoas?"',
].join('\n');

const PDI_DETAILS = [
  '## O que essa skill faz',
  '',
  'A **PDI Builder** estrutura planos de desenvolvimento individual com base em competências, gaps e objetivos de carreira. Trabalha tanto com PDIs novos quanto com revisão de planos existentes.',
  '',
  '## Quando ativar',
  '',
  '- Quando vai **montar um PDI** do zero pra um colaborador',
  '- Quando precisa **revisar PDIs em andamento** e ajustar prioridades',
  '- Quando quer **sugestões de ações** pra uma competência específica',
  '- Quando está **atrasado** com PDIs e precisa de uma visão geral',
  '',
  '## Como ela responde',
  '',
  '1. Considera **nível atual + objetivo** antes de sugerir ações',
  '2. Mistura **formação + prática + mentoria** (modelo 70-20-10)',
  '3. Coloca **prazos realistas** alinhados com ciclos de avaliação',
  '4. Conecta com **metas e feedbacks** quando há contexto',
  '',
  '## Exemplos de prompt',
  '',
  '- "Sugira ações de PDI para liderança técnica"',
  '- "Quais planos estão atrasados no meu time?"',
  '- "Como conectar o PDI da Ana com a meta de comunicação?"',
].join('\n');

const CLIMA_DETAILS = [
  '## O que essa skill faz',
  '',
  'A **Clima Analyzer** lê indicadores de clima organizacional, identifica padrões e levanta alertas que merecem atenção da liderança. É menos sobre criar pesquisa e mais sobre **interpretar** o que já existe.',
  '',
  '## Quando ativar',
  '',
  '- Pra entender **tendências** ao longo do tempo',
  '- Pra **comparar** equipes ou dimensões diferentes',
  '- Pra encontrar **correlações** entre indicadores',
  '- Quando o eNPS caiu e você quer **investigar** o porquê',
  '',
  '## Como ela responde',
  '',
  '1. Começa pelo **ponto mais crítico** identificado',
  '2. Diferencia **sinal** de **ruído estatístico**',
  '3. Sugere **ações imediatas** e **ações de médio prazo**',
  '4. Recomenda quando **investigar mais a fundo** vs agir já',
  '',
  '## Exemplos de prompt',
  '',
  '- "Como está o eNPS do meu time?"',
  '- "Compare clima entre as equipes de Engenharia e Produto"',
  '- "Por que a satisfação caiu este trimestre?"',
].join('\n');

const FEEDBACK_DETAILS = [
  '## O que essa skill faz',
  '',
  'A **Feedback Coach** te ajuda a escrever, revisar e estruturar feedbacks construtivos. Foca em comportamento observável e usa modelos consagrados (SBI, COIN).',
  '',
  '## Quando ativar',
  '',
  '- Antes de uma **conversa difícil** com alguém do time',
  '- Pra **revisar** um feedback que você já escreveu',
  '- Quando precisa preparar uma **devolutiva** de avaliação',
  '- Quando quer **transformar uma reclamação** em feedback acionável',
  '',
  '## Como ela responde',
  '',
  '1. Primeiro **pergunta o contexto** (situação, comportamento, impacto)',
  '2. Reescreve em **modelo estruturado** (SBI por padrão)',
  '3. Aponta **suposições** disfarçadas de fato e remove',
  '4. Sugere **convite à conversa**, não julgamento fechado',
  '',
  '## Exemplos de prompt',
  '',
  '- "Me ajude a escrever um feedback construtivo sobre atrasos"',
  '- "Modelo SBI para conversa difícil"',
  '- "Revise esse feedback que escrevi pra ver se está claro"',
].join('\n');

const NR1_DETAILS = [
  '## O que essa skill faz',
  '',
  'A **NR-1 Compliance** tira dúvidas sobre a Norma Regulamentadora 1 (gestão de riscos ocupacionais e psicossociais) e ajuda a gerar checklists e planos de ação alinhados com a legislação brasileira atualizada.',
  '',
  '## Quando ativar',
  '',
  '- Quando precisa **entender** uma exigência específica da NR-1',
  '- Quando vai **montar checklist** pro seu setor ou empresa',
  '- Quando quer saber se **está em conformidade** com algum requisito',
  '- Quando precisa **explicar** a norma pra alguém da operação',
  '',
  '## Como ela responde',
  '',
  '1. **Cita o item da norma** quando responde sobre exigência específica',
  '2. Diferencia **obrigatório** de **recomendado**',
  '3. Foca em **aplicação prática** · evita jargão jurídico desnecessário',
  '4. Aponta **prazos** e **prioridades** quando há múltiplas pendências',
  '',
  '## Exemplos de prompt',
  '',
  '- "Checklist NR-1 para meu setor de produção"',
  '- "O que mudou na NR-1 recentemente?"',
  '- "Como avaliar riscos psicossociais segundo a norma?"',
].join('\n');

export const SMARTLEADER_SYSTEM_SKILLS: readonly SiaSkill[] = [
  {
    id: id('pulse'),
    slug: 'pulse',
    name: 'Pesquisas Pulse',
    description: 'Crie e analise pesquisas rápidas de clima e engajamento.',
    details: PULSE_DETAILS,
    tone: 'blue',
    triggerKeywords: ['pulse', 'pesquisa', 'survey', 'clima'],
    systemPromptHint: 'Especialista em pesquisas pulse e clima organizacional.',
    type: 'system',
    installed: true,
  },
  {
    id: id('pdi'),
    slug: 'pdi',
    name: 'PDI Builder',
    description: 'Monte planos de desenvolvimento individual com base em competências.',
    details: PDI_DETAILS,
    tone: 'green',
    triggerKeywords: ['pdi', 'desenvolvimento', 'plano', 'carreira', 'competência', 'competencia'],
    systemPromptHint: 'Especialista em planos de desenvolvimento e jornadas de carreira.',
    type: 'system',
    installed: true,
  },
  {
    id: id('clima'),
    slug: 'clima',
    name: 'Clima Analyzer',
    description: 'Analise indicadores de clima organizacional e identifique alertas.',
    details: CLIMA_DETAILS,
    tone: 'orange',
    triggerKeywords: ['clima', 'temperatura', 'risco', 'alerta', 'enps', 'e-nps'],
    systemPromptHint: 'Analista de clima organizacional · interpretação de dados e ações.',
    type: 'system',
    installed: true,
  },
  {
    id: id('feedback'),
    slug: 'feedback',
    name: 'Feedback Coach',
    description: 'Escreva e revise feedbacks construtivos seguindo boas práticas.',
    details: FEEDBACK_DETAILS,
    tone: 'violet',
    triggerKeywords: ['feedback', 'devolutiva', '1on1', 'one on one', 'conversa'],
    systemPromptHint: 'Coach de feedback · modelo SBI, foco em comportamento observável.',
    type: 'system',
    installed: true,
  },
  {
    id: id('nr1'),
    slug: 'nr1',
    name: 'NR-1 Compliance',
    description: 'Tire dúvidas e gere checklists de compliance trabalhista NR-1.',
    details: NR1_DETAILS,
    tone: 'gray',
    triggerKeywords: ['nr-1', 'nr1', 'compliance', 'risco psicossocial', 'norma regulamentadora'],
    systemPromptHint: 'Especialista em NR-1 e gestão de riscos psicossociais (legislação BR).',
    type: 'system',
    installed: true,
  },
];

export const MODULE_TO_SUGGESTED_SKILLS: Readonly<Record<string, readonly SiaSkillId[]>> = {
  inicio: [id('pulse'), id('pdi'), id('feedback')],
  pesquisas: [id('pulse'), id('clima')],
  avaliacoes: [id('pdi'), id('feedback')],
  metas: [id('pdi'), id('feedback')],
  feedback: [id('feedback'), id('pdi')],
  treinamento: [id('pdi')],
  desempenho: [id('feedback'), id('pdi'), id('pulse')],
  jornada: [id('pdi'), id('feedback')],
};

export const SUGGESTED_PROMPTS: Readonly<Record<SiaSkillId, readonly string[]>> = {
  [id('pulse')]: [
    'Crie um Pulse de bem-estar pra esta semana',
    'Resuma a última pesquisa em 3 pontos',
  ],
  [id('pdi')]: [
    'Sugira ações de PDI para liderança técnica',
    'Quais planos estão atrasados no meu time?',
  ],
  [id('clima')]: [
    'Como está o eNPS do meu time?',
    'Compare clima entre equipes',
  ],
  [id('feedback')]: [
    'Me ajude a escrever um feedback construtivo',
    'Modelo SBI para conversa difícil',
  ],
  [id('nr1')]: [
    'Checklist NR-1 para o meu setor',
    'O que mudou na NR-1 recentemente?',
  ],
};

export const FALLBACK_WELCOME_SKILL_IDS: readonly SiaSkillId[] = [
  id('pulse'),
  id('pdi'),
  id('feedback'),
];
