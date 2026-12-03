/**
 * Dados de exemplo do protótipo · um curso de onboarding (processo de
 * integração de quem acabou de chegar na empresa) que passa pelos 8 tipos de
 * atividade, e a fábrica do curso vazio. Store mock · descarta no port.
 */
import type { Activity, Course, CourseModule, Facilitator, QuizQuestion } from '../types';
import { NEW_COURSE_TITLE } from '../rules/course';

/** Curso que o botão de estado do protótipo alterna entre vazio e preenchido. */
export const PROTOTYPE_COURSE_ID = 'course-onboarding';
export const SAMPLE_AUTHOR = 'Mariana Senciani';

const COVER_URL =
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80';

let sequence = 0;
/** Id local · `prefixo-timestamp-sequência`. */
export function newId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence}`;
}

function question(id: string, prompt: string, options: string[], correctIndex: number): QuizQuestion {
  return {
    id,
    prompt,
    kind: 'single',
    options: options.map((text, index) => ({ id: `${id}-o${index + 1}`, text, correct: index === correctIndex })),
  };
}

const MODULE_WELCOME: Activity[] = [
  {
    id: 'ob-m1-scorm',
    type: 'scorm',
    title: 'Nossa história, missão e valores',
    duration: '00:20:00',
    file: { id: 'f-ob-scorm', name: 'cultura-e-valores.zip', size: 5_242_880 },
    sections: [
      { title: 'Como tudo começou', body: 'A empresa nasceu para aproximar líderes e times com dados e conversas de qualidade. Hoje atende mais de 500 clientes no Brasil.' },
      { title: 'Missão e visão', body: 'Missão: desenvolver pessoas para que as empresas cresçam junto com elas. Visão: ser a plataforma de gestão de pessoas mais usada do país.' },
      { title: 'Valores no dia a dia', body: 'Transparência nas decisões, feedback como hábito, autonomia com responsabilidade e o cliente no centro das prioridades.' },
    ],
  },
  {
    id: 'ob-m1-pdf',
    type: 'pdf',
    title: 'Manual do colaborador',
    duration: '00:15:00',
    file: { id: 'f-ob-manual', name: 'manual-do-colaborador.pdf', size: 2_097_152 },
  },
  {
    id: 'ob-m1-embed',
    type: 'embed',
    title: 'Boas-vindas da liderança',
    duration: '00:08:00',
    url: 'https://www.youtube.com/watch?v=boas-vindas',
    lockSeek: false,
  },
  {
    id: 'ob-m1-quiz',
    type: 'quiz',
    title: 'Quiz · Cultura e valores',
    duration: '00:05:00',
    quiz: {
      description: 'Três perguntas rápidas sobre o que você viu no módulo.',
      minScore: 6,
      maxAttempts: 3,
      showAnswerKey: true,
      shuffleAnswers: false,
      questions: [
        question('ob-q1', 'Qual destes é um dos valores da empresa?', ['Decisões tomadas sem explicação', 'Feedback como hábito', 'Metas individuais acima do time', 'Evitar conversas difíceis'], 1),
        question('ob-q2', 'O que o onboarding busca garantir nos primeiros dias?', ['Que você conheça pessoas, cultura e ferramentas para começar com segurança', 'Que você entregue resultados na primeira semana', 'Que você aprenda tudo sozinho', 'Que você só participe de treinamentos técnicos'], 0),
        question('ob-q3', 'Onde ficam as regras de convivência e benefícios?', ['No grupo de mensagens do time', 'No manual do colaborador', 'Apenas com o RH, sob pedido', 'Não existem regras escritas'], 1),
      ],
    },
  },
];

const MODULE_TOOLS: Activity[] = [
  {
    id: 'ob-m2-video',
    type: 'video',
    title: 'Tour pelas ferramentas do dia a dia',
    duration: '00:12:00',
    file: { id: 'f-ob-tour', name: 'tour-ferramentas.mp4', size: 48_234_496 },
    lockSeek: true,
  },
  {
    id: 'ob-m2-link',
    type: 'link',
    title: 'Portal de benefícios',
    duration: '00:10:00',
    url: 'https://beneficios.empresa.com.br/',
    domain: 'beneficios.empresa.com.br',
  },
  {
    id: 'ob-m2-audio',
    type: 'audio',
    title: 'Podcast · Como funciona o ciclo de feedback',
    duration: '00:18:00',
    file: { id: 'f-ob-podcast', name: 'ciclo-de-feedback.mp3', size: 17_825_792 },
  },
];

const MODULE_FIRST_DAYS: Activity[] = [
  {
    id: 'ob-m3-presential',
    type: 'presential',
    title: 'Encontro de integração com o time',
    duration: '02:00:00',
    presential: { requiredAttendances: 1, optionalAttendance: true },
  },
  {
    id: 'ob-m3-pdf',
    type: 'pdf',
    title: 'Plano de 30, 60 e 90 dias',
    duration: '00:10:00',
    file: { id: 'f-ob-plano', name: 'plano-30-60-90.pdf', size: 786_432 },
  },
  {
    id: 'ob-m3-quiz',
    type: 'quiz',
    title: 'Quiz · Primeiros passos',
    duration: '00:05:00',
    quiz: {
      description: 'Confira se você já sabe por onde começar.',
      minScore: 7,
      maxAttempts: 2,
      showAnswerKey: true,
      shuffleAnswers: false,
      questions: [
        question('ob-q4', 'Com quem você alinha as metas dos primeiros 90 dias?', ['Com o RH apenas', 'Com a sua liderança direta', 'Com o time de outra área', 'Ninguém, elas chegam prontas'], 1),
        question('ob-q5', 'Qual é o papel do padrinho ou madrinha no onboarding?', ['Avaliar o seu desempenho', 'Ser a referência para dúvidas do dia a dia', 'Substituir a liderança', 'Aprovar férias'], 1),
      ],
    },
  },
];

function onboardingModules(): CourseModule[] {
  return [
    {
      id: 'ob-module-1',
      name: 'Módulo 1',
      theme: 'Boas-vindas e cultura',
      activities: MODULE_WELCOME,
      supportMaterials: [{ id: 'f-ob-organograma', name: 'organograma.pdf', size: 421_888 }],
    },
    { id: 'ob-module-2', name: 'Módulo 2', theme: 'Ferramentas, benefícios e rotina', activities: MODULE_TOOLS, supportMaterials: [] },
    {
      id: 'ob-module-3',
      name: 'Módulo 3',
      theme: 'Seus primeiros 90 dias',
      activities: MODULE_FIRST_DAYS,
      supportMaterials: [{ id: 'f-ob-checklist', name: 'checklist-primeira-semana.pdf', size: 204_800 }],
    },
  ];
}

/** Estado "preenchido" · todos os campos do editor com o curso de onboarding. */
export function filledCourse(facilitators: Facilitator[]): Course {
  const now = new Date().toISOString();
  return {
    id: PROTOTYPE_COURSE_ID,
    status: 'draft',
    author: SAMPLE_AUTHOR,
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    title: 'Onboarding: integração de novos colaboradores',
    description:
      'Seja bem-vindo! Este curso conduz a sua integração: você conhece a história, a missão e os valores da empresa, aprende a usar as ferramentas e os benefícios do dia a dia e organiza os seus primeiros 90 dias com a liderança. Ao final, você sabe a quem recorrer, como as coisas funcionam por aqui e o que se espera de você no começo da jornada.',
    categoryIds: ['cultura', 'Onboarding'],
    cover: { url: COVER_URL, source: 'gallery' },
    cost: '850,00',
    learningOutcomes: [
      'Conhecer a história, a missão e os valores da empresa',
      'Usar as ferramentas e os canais de comunicação do dia a dia',
      'Encontrar benefícios, políticas e regras de convivência',
      'Combinar com a liderança as metas dos primeiros 90 dias',
    ],
    settings: { featured: true, hideOutsideTrails: false, sequentialNavigation: true },
    /* Modelo da base · ver BUILTIN_TEMPLATES em data/certificateStore.ts. */
    certificate: { templateId: 'certificate-classic', showVersion: true, requireSignature: false },
    modules: onboardingModules(),
    facilitators,
    enrollment: { access: 'everyone', requirement: 'mandatory', classIds: [] },
    achievements: [
      { id: 'ob-achievement-1', name: 'Primeiros passos', completionPct: 50, points: 30, badgeId: 'rocket' },
      { id: 'ob-achievement-2', name: 'Integração concluída', completionPct: 100, points: 100, badgeId: 'trophy' },
    ],
  };
}

/** "+ Novo conteúdo" no SML cria o rascunho na hora, com o título padrão. */
export function emptyCourse(id: string, author: string): Course {
  const now = new Date().toISOString();
  return {
    id,
    status: 'draft',
    author,
    createdAt: now,
    updatedAt: now,
    publishedAt: null,
    title: NEW_COURSE_TITLE,
    description: '',
    categoryIds: [],
    cover: null,
    cost: '',
    learningOutcomes: [],
    settings: { featured: false, hideOutsideTrails: true, sequentialNavigation: false },
    certificate: { templateId: null, showVersion: true, requireSignature: false },
    modules: [{ id: newId('module'), name: 'Módulo 1', theme: '', activities: [], supportMaterials: [] }],
    facilitators: [],
    enrollment: { access: null, requirement: null, classIds: [] },
    achievements: [],
  };
}
