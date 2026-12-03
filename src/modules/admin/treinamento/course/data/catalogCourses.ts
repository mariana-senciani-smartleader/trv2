/**
 * Curso de exemplo para cada conteúdo do catálogo · o seed da Universidade só
 * tinha uma lista de "episódios" de vídeo simulado. Aqui cada conteúdo vira um
 * curso de verdade pro colaborador: 2 ou 3 módulos, cada um com lição SCORM,
 * PDF, vídeo e quiz, abertos pelo mesmo player do curso autorado no editor.
 *
 * Mock · descarta no port. Os PDFs são os arquivos reais de
 * `Conteúdos Curso/` (copiados pra `public/training/`); o vídeo é um arquivo
 * CC0 de demonstração servido por URL, até existir vídeo próprio dos cursos.
 */
import type { Activity, Course, CourseModule, LearnerProgress, QuizQuestion } from '../types';
import { defaultAchievements } from '../rules/gamification';
import { personFor } from './people';

/** O mínimo que o gerador precisa de um conteúdo do catálogo. */
export interface CatalogSource {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  cast: string[];
  learningOutcomes: string[];
  episodes: { title: string }[];
  categoryIds?: string[];
}

/** Vídeo de demonstração (CC0, MDN) · trocar pela mídia real de cada curso. */
export const SAMPLE_VIDEO_URL = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const PDF_COUNT = 3;

const MODULE_THEMES = ['Fundamentos e conceitos', 'Da teoria à prática', 'Consolidação e próximos passos'];

/** Alternativas erradas do quiz · objetivos que não pertencem a curso nenhum do catálogo. */
const DISTRACTORS = [
  'Decorar o organograma completo da empresa',
  'Substituir as conversas com a liderança por relatórios',
  'Evitar feedback para não gerar conflito no time',
  'Concentrar todas as decisões em uma única pessoa',
  'Tratar todos os projetos com o mesmo nível de prioridade',
  'Adiar o planejamento até o fim do trimestre',
];

function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

function question(id: string, prompt: string, correct: string, wrong: string[], correctIndex: number): QuizQuestion {
  const texts = [...wrong];
  texts.splice(correctIndex, 0, correct);
  return {
    id,
    prompt,
    kind: 'single',
    options: texts.map((text, index) => ({ id: `${id}-o${index + 1}`, text, correct: index === correctIndex })),
  };
}

function buildModule(source: CatalogSource, index: number, total: number): CourseModule {
  const prefix = `${source.id}-m${index + 1}`;
  const theme = MODULE_THEMES[index];
  const outcomes = source.learningOutcomes.length > 0 ? source.learningOutcomes : [`Aplicar os conceitos de ${source.title}`];
  /* Cada módulo fica com uma fatia dos objetivos do curso. */
  const own = outcomes.filter((_, position) => position % total === index);
  const focus = own.length > 0 ? own : [outcomes[index % outcomes.length]];
  const episode = source.episodes[index]?.title ?? `${theme} em ação`;
  const seed = hash(prefix);
  const wrong = (offset: number) => [0, 1, 2].map((step) => DISTRACTORS[(seed + offset + step) % DISTRACTORS.length]);
  const pdf = (index % PDF_COUNT) + 1;

  const activities: Activity[] = [
    {
      id: `${prefix}-scorm`,
      type: 'scorm',
      title: `Lição interativa · ${theme}`,
      duration: '00:15:00',
      file: { id: `${prefix}-scorm-file`, name: `licao-${index + 1}.zip`, size: 3_145_728 },
      sections: [
        {
          title: 'Por que isso importa',
          body: `${source.description} Neste módulo o foco é ${theme.toLowerCase()}: entender o contexto antes de partir para a ferramenta.`,
        },
        ...focus.map((outcome) => ({
          title: outcome,
          body: `Na prática, isso significa observar uma situação real do seu time, nomear o que está acontecendo e escolher uma ação pequena para testar ainda nesta semana. Anote o resultado: é ele que vira aprendizado, não a teoria.`,
        })),
        {
          title: 'Leve para o seu dia a dia',
          body: 'Escolha uma situação da sua rotina em que este tema aparece, combine com a sua liderança o que você vai experimentar e marque uma data para revisar o que funcionou.',
        },
      ],
    },
    {
      id: `${prefix}-pdf`,
      type: 'pdf',
      title: `Material de apoio · ${theme}`,
      duration: '00:10:00',
      file: { id: `${prefix}-pdf-file`, name: `material-modulo-${index + 1}.pdf`, size: 66_000, url: `/training/modulo-${pdf}.pdf` },
    },
    {
      id: `${prefix}-video`,
      type: 'video',
      title: episode,
      duration: '00:00:05',
      file: { id: `${prefix}-video-file`, name: `aula-${index + 1}.mp4`, size: 1_100_000, url: SAMPLE_VIDEO_URL },
      lockSeek: false,
    },
    {
      id: `${prefix}-quiz`,
      type: 'quiz',
      title: `Quiz · ${theme}`,
      duration: '00:05:00',
      quiz: {
        description: 'Duas perguntas rápidas para fixar o que você viu no módulo.',
        minScore: 5,
        maxAttempts: 3,
        showAnswerKey: true,
        shuffleAnswers: false,
        questions: [
          question(`${prefix}-q1`, `Qual destes é um objetivo de "${source.title}"?`, focus[0], wrong(0), seed % 4),
          question(
            `${prefix}-q2`,
            'Qual é a melhor forma de levar o conteúdo do módulo para a rotina?',
            'Escolher uma situação real da semana, praticar e revisar o resultado com a liderança',
            ['Esperar o próximo treinamento para começar a aplicar', 'Guardar o material e consultar só em caso de dúvida', 'Aplicar tudo de uma vez, sem combinar com o time'],
            (seed >> 3) % 4,
          ),
        ],
      },
    },
  ];

  return { id: `${prefix}`, name: `Módulo ${index + 1}`, theme, activities, supportMaterials: [] };
}

/**
 * Descrição longa do curso · a do catálogo tem uma ou duas frases, e a página
 * do curso pede um texto de verdade. Cada parágrafo sai de um dado do próprio
 * conteúdo (resumo, objetivos, módulos), então dois cursos não terminam com o
 * mesmo texto · era o que fazia tudo parecer o mesmo curso com outro título.
 */
function fullDescription(source: CatalogSource, modules: number): string {
  const outcomes = source.learningOutcomes.filter((item) => item.trim());
  const lessons = source.episodes.map((episode) => episode.title).filter(Boolean);
  const paragraphs = [source.description];

  if (outcomes.length > 0) {
    const list = outcomes.map((item) => item.charAt(0).toLowerCase() + item.slice(1));
    const last = list.length > 1 ? ` e ${list[list.length - 1]}` : '';
    paragraphs.push(
      `Ao final você vai conseguir ${list.slice(0, -1).join(', ')}${last}${list.length === 1 ? list[0] : ''}. ` +
        `Cada objetivo é trabalhado em um momento diferente do curso: primeiro o conceito, depois o exemplo e por fim a prática.`,
    );
  }

  if (lessons.length > 0) {
    paragraphs.push(
      `São ${modules} módulos, que passam por ${lessons.slice(0, 3).join(', ')}` +
        `${lessons.length > 3 ? ` e mais ${lessons.length - 3} aulas` : ''}. ` +
        `Cada módulo tem uma lição interativa, um material de apoio em PDF, uma aula em vídeo e um quiz de fixação.`,
    );
  }

  paragraphs.push(
    'O curso é feito no seu ritmo: o progresso fica salvo a cada atividade concluída e você continua de onde parou. ' +
      'Ao fechar os 100%, o certificado fica disponível na aba "Meus certificados".',
  );

  return paragraphs.join('\n\n');
}

/** Curso do colaborador para um conteúdo do catálogo que não nasceu no editor. */
export function courseFromCatalog(source: CatalogSource): Course {
  const total = 2 + (hash(source.id) % 2);
  const created = '2026-09-01T12:00:00.000Z';
  const facilitators = source.cast.slice(0, 2).map((rawName, index) => {
    const person = personFor(rawName);
    const slug = rawName.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '.');
    return {
      id: `${source.id}-facilitator-${index + 1}`,
      name: person.name,
      email: `${slug}@empresa.com.br`,
      kind: 'internal' as const,
      role: person.role,
      photoUrl: person.photoUrl,
    };
  });

  return {
    id: source.id,
    status: 'published',
    author: facilitators[0]?.name ?? 'Equipe de Treinamento',
    createdAt: created,
    updatedAt: created,
    publishedAt: created,
    title: source.title,
    description: fullDescription(source, total),
    categoryIds: source.categoryIds ?? [],
    cover: source.thumbnail ? { url: source.thumbnail, source: 'gallery' } : null,
    cost: '',
    learningOutcomes: source.learningOutcomes,
    settings: { featured: false, hideOutsideTrails: false, sequentialNavigation: false },
    certificate: { templateId: 'certificate-classic', showVersion: true, requireSignature: false },
    modules: Array.from({ length: total }, (_, index) => buildModule(source, index, total)),
    facilitators,
    enrollment: { access: 'everyone', requirement: 'optional', classIds: [] },
    /* Curso que não nasceu no editor não passou pela etapa de Gamificação ·
       entra com os marcos padrão pra comemoração da metade existir em todo o
       catálogo, não só nos cursos autorados. */
    achievements: defaultAchievements(source.id),
  };
}

/**
 * Progresso inicial coerente com o percentual que o catálogo já mostrava · um
 * conteúdo em "Continue Aprendendo" abre com as primeiras atividades feitas.
 */
export function progressFromPercent(course: Course, percent: number): LearnerProgress {
  const ids = course.modules.flatMap((module) => module.activities.map((activity) => activity.id));
  const done = Math.min(ids.length, Math.round((ids.length * Math.max(0, percent)) / 100));
  return { completedActivityIds: ids.slice(0, done), quizAttempts: {} };
}
