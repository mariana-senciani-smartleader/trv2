/**
 * Skills "system" do Smartleader · conteúdo de domínio do produto.
 *
 * Diferença pacote vs produto · @smartleader/ui é design system (infra de UI da SIA ·
 * modal, slash menu, persistência, voice mode, KB). As 5 skills abaixo (PDI Builder,
 * SmartCoach, Post Builder, FB Builder, Recognition Builder) são **dados do produto
 * Smartleader** · ficam aqui no Nutshell, viajam via prop `systemSkills` do
 * `<SiaProvider>`. Refinar uma skill = editar este arquivo + deploy do Nutshell ·
 * zero bump do pacote.
 *
 * Outros consumers futuros (ex MeuSmartleader pra clientes diretos) podem montar
 * suas próprias skills com conteúdo próprio sem mexer no pacote.
 */

import type { SiaSkill, SiaSkillId } from '@smartleader/ui';

const id = (s: string) => s as SiaSkillId;

const PDI_DETAILS = [
  '## O que essa skill faz',
  '',
  'Transforma uma avaliação, uma observação ou um gap percebido em um PDI completo e equilibrado: ações práticas no trabalho real, aprendizado com outras pessoas e conteúdo formal, na proporção certa (metodologia 70-20-10). Você sai com o plano pronto e com clareza do seu papel nele.',
  '',
  '## Quando ativar',
  '',
  'Depois de uma avaliação de desempenho, quando você percebe que alguém do time precisa evoluir em algo específico, ou quando quer estruturar o crescimento de um colaborador e não sabe por onde começar.',
  '',
  '## Como ela responde',
  '',
  'Primeiro entende o colaborador e o que você já tentou. Depois constrói o plano com você, bloco a bloco: o gap, o objetivo, as ações, o indicador de progresso e o seu papel como líder. Cada sugestão vem com o raciocínio junto, e você decide o que entra. No final, o PDI completo, pronto para registrar.',
  '',
  '## Exemplos de prompt',
  '',
  '- "Quero montar um PDI para a Ana, ela precisa desenvolver comunicação"',
  '- "O Pedro foi mal avaliado em liderança, me ajuda a criar um plano pra ele"',
  '- "Como desenvolvo a proatividade de alguém do meu time?"',
].join('\n');

const SMARTCOACH_DETAILS = [
  '## O que essa skill faz',
  '',
  'Conduz uma conversa estruturada em que você é o protagonista. A SIA não dá respostas prontas: faz as perguntas certas para você enxergar a situação com mais clareza, descobrir opções que não tinha considerado e sair com ações concretas e datadas.',
  '',
  '## Quando ativar',
  '',
  'Quando você está diante de uma decisão difícil, um desafio de carreira, um conflito no trabalho, ou simplesmente sente que precisa organizar as ideias sobre o seu momento profissional.',
  '',
  '## Como ela responde',
  '',
  'Como um coach de verdade: uma pergunta por vez, escuta ativa e zero julgamento. A conversa flui naturalmente do que você quer alcançar até o que você vai fazer a respeito. No final, você recebe uma síntese da sessão e um checklist com os compromissos que você mesmo definiu.',
  '',
  '## Exemplos de prompt',
  '',
  '- "Quero refletir sobre os próximos passos da minha carreira"',
  '- "Estou com dificuldade de me posicionar com a minha liderança"',
  '- "Recebi uma proposta interna e não sei se aceito"',
].join('\n');

const POST_DETAILS = [
  '## O que essa skill faz',
  '',
  'Escreve o texto da sua comunicação interna usando técnicas de comunicação que garantem leitura e engajamento. Você diz o tema, escolhe o objetivo (só avisar, engajar ou criar urgência) e recebe o post pronto para publicar e enviar.',
  '',
  '## Quando ativar',
  '',
  'Sempre que precisar comunicar algo para colaboradores ou líderes: abertura de pesquisa, prazo de avaliação, treinamento disponível, aviso operacional, campanha de cultura.',
  '',
  '## Como ela responde',
  '',
  'Rápido e sem formulário. No máximo uma pergunta para completar o que faltar, a escolha do objetivo da mensagem e pronto: texto na tela, com o tamanho certo para ser lido em menos de 30 segundos. Quer ajustar o tom ou outra versão? É só pedir.',
  '',
  '## Exemplos de prompt',
  '',
  '- "Preciso avisar que segunda será home office"',
  '- "Cria um post para abrir a pesquisa de clima"',
  '- "O prazo da avaliação termina sexta e muita gente não respondeu ainda"',
].join('\n');

const FB_DETAILS = [
  '## O que essa skill faz',
  '',
  'Pega aquela situação que está incomodando (ou aquele comportamento que merece reforço) e transforma em um feedback bem construído: fato específico, efeito real e um acordo de próximo passo. Sem rótulos, sem rodeios e sem parecer bronca.',
  '',
  '## Quando ativar',
  '',
  'Quando você precisa dar um feedback e quer fazer isso bem feito. Vale para corrigir um comportamento, reforçar algo positivo, ou destravar aquela conversa que você vem adiando.',
  '',
  '## Como ela responde',
  '',
  'Direto ao ponto. Ela aproveita tudo que você já contou, pergunta só o que falta e entrega o texto do feedback pronto para registrar, com o raciocínio de cada trecho explicado. Se quiser, gera também um roteiro para conduzir a conversa no seu 1:1.',
  '',
  '## Exemplos de prompt',
  '',
  '- "Preciso dar um feedback pro João sobre os atrasos nas entregas"',
  '- "A Maria mandou muito bem na apresentação e quero reforçar isso"',
  '- "Como falo com ele sobre a postura nas reuniões sem desmotivar?"',
].join('\n');

const RECOGNITION_DETAILS = [
  '## O que essa skill faz',
  '',
  'Cria o texto do reconhecimento nomeando o que a pessoa fez de concreto e o efeito que isso gerou. O resultado é um elogio específico, inspirador e genuíno, pronto para publicar. Ela também te ajuda a escolher a melhor forma de entregar: em público, em particular ou registrado na plataforma.',
  '',
  '## Quando ativar',
  '',
  'Quando alguém do time fez algo que merece ser reconhecido: uma entrega de destaque, uma atitude que ajudou o time, um esforço que não pode passar em branco. E também quando você sente que anda reconhecendo pouco e quer mudar isso.',
  '',
  '## Como ela responde',
  '',
  'É a sessão mais rápida do SIA. Você conta o que aconteceu, ela lapida o texto e entrega pronto para copiar e publicar. Reconhecimento bom é dado perto do fato, então ela não te prende em perguntas.',
  '',
  '## Exemplos de prompt',
  '',
  '- "Quero elogiar o José pela entrega do projeto"',
  '- "A Carla segurou uma situação difícil com o cliente essa semana"',
  '- "Meu time está desanimado, quero começar a reconhecer mais as pessoas"',
].join('\n');

export const SMARTLEADER_SYSTEM_SKILLS: readonly SiaSkill[] = [
  {
    id: id('pdi'),
    slug: 'pdi',
    name: 'PDI Builder',
    description:
      'Constrói Planos de Desenvolvimento Individual junto com você, para que cada ação tenha um porquê e o plano saia do papel.',
    details: PDI_DETAILS,
    tone: 'green',
    triggerKeywords: [
      'pdi',
      'plano de desenvolvimento',
      'desenvolver colaborador',
      'gap de competência',
      'gap de competencia',
      'plano de crescimento',
      'evoluir alguém do time',
      'evoluir alguem do time',
    ],
    systemPromptHint:
      'Constrói PDI com o líder · metodologia 70-20-10, bloco a bloco (gap, objetivo, ações, indicador, papel do líder).',
    type: 'system',
    installed: true,
  },
  {
    id: id('smartcoach'),
    slug: 'smartcoach',
    name: 'SmartCoach',
    description:
      'Uma sessão de coaching individual para você pensar com clareza sobre carreira, desafios e decisões do trabalho.',
    details: SMARTCOACH_DETAILS,
    tone: 'blue',
    triggerKeywords: [
      'coaching',
      'sessão de coaching',
      'sessao de coaching',
      'refletir sobre carreira',
      'tomada de decisão',
      'tomada de decisao',
      'desafio profissional',
      'evoluir profissionalmente',
      'dilema no trabalho',
    ],
    systemPromptHint:
      'Coach individual · uma pergunta por vez, escuta ativa, zero respostas prontas; fecha com síntese e checklist de compromissos.',
    type: 'system',
    installed: true,
  },
  {
    id: id('post'),
    slug: 'post',
    name: 'Post Builder',
    description:
      'Cria comunicações internas prontas para publicar: curtas, claras e escritas para gente de verdade ler.',
    details: POST_DETAILS,
    tone: 'orange',
    triggerKeywords: [
      'comunicado',
      'post',
      'aviso',
      'comunicação interna',
      'comunicacao interna',
      'divulgar',
      'campanha interna',
      'e-mail para colaboradores',
    ],
    systemPromptHint:
      'Redator de comunicação interna · texto curto e claro, objetivo avisar/engajar/urgência, pronto pra publicar em menos de 30s de leitura.',
    type: 'system',
    installed: true,
  },
  {
    id: id('fb'),
    slug: 'fb',
    name: 'FB Builder',
    description:
      'Estrutura o feedback que você precisa dar, transformando situações difíceis em conversas claras e construtivas.',
    details: FB_DETAILS,
    tone: 'violet',
    triggerKeywords: [
      'feedback',
      'dar um feedback',
      'conversa difícil',
      'conversa dificil',
      'corrigir comportamento',
      'reforçar comportamento',
      'reforcar comportamento',
      'não sei como falar com',
      'nao sei como falar com',
    ],
    systemPromptHint:
      'Estrutura feedback · fato específico, efeito real, acordo de próximo passo; sem rótulos, com roteiro opcional pro 1:1.',
    type: 'system',
    installed: true,
  },
  {
    id: id('recognition'),
    slug: 'recognition',
    name: 'Recognition Builder',
    description:
      'Transforma um "mandou bem" em um reconhecimento que a pessoa vai guardar, e ter orgulho de compartilhar.',
    details: RECOGNITION_DETAILS,
    tone: 'gray',
    triggerKeywords: [
      'elogiar',
      'reconhecer',
      'elogio',
      'reconhecimento',
      'parabenizar',
      'valorizar',
      'destacar alguém do time',
      'destacar alguem do time',
    ],
    systemPromptHint:
      'Escreve reconhecimento específico e genuíno · nomeia o que a pessoa fez e o efeito gerado; sugere a melhor forma de entregar.',
    type: 'system',
    installed: true,
  },
];

export const MODULE_TO_SUGGESTED_SKILLS: Readonly<Record<string, readonly SiaSkillId[]>> = {
  inicio: [id('pdi'), id('fb'), id('recognition')],
  pesquisas: [id('post'), id('fb')],
  pdi: [id('pdi'), id('smartcoach')],
  avaliacoes: [id('pdi'), id('smartcoach')],
  metas: [id('pdi'), id('fb')],
  feedback: [id('fb'), id('recognition'), id('pdi')],
  treinamento: [id('pdi'), id('post')],
  desempenho: [id('fb'), id('pdi'), id('smartcoach')],
  jornada: [id('recognition'), id('pdi')],
};

export const SUGGESTED_PROMPTS: Readonly<Record<SiaSkillId, readonly string[]>> = {
  [id('pdi')]: [
    'Quero montar um PDI para a Ana, ela precisa desenvolver comunicação',
    'O Pedro foi mal avaliado em liderança, me ajuda a criar um plano pra ele',
  ],
  [id('smartcoach')]: [
    'Quero refletir sobre os próximos passos da minha carreira',
    'Estou com dificuldade de me posicionar com a minha liderança',
  ],
  [id('post')]: [
    'Preciso avisar que segunda será home office',
    'Cria um post para abrir a pesquisa de clima',
  ],
  [id('fb')]: [
    'Preciso dar um feedback pro João sobre os atrasos nas entregas',
    'A Maria mandou muito bem na apresentação e quero reforçar isso',
  ],
  [id('recognition')]: [
    'Quero elogiar o José pela entrega do projeto',
    'A Carla segurou uma situação difícil com o cliente essa semana',
  ],
};

export const FALLBACK_WELCOME_SKILL_IDS: readonly SiaSkillId[] = [
  id('fb'),
  id('recognition'),
  id('pdi'),
];
