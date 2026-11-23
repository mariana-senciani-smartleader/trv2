import type { Competence } from '../types';

/* Base de competências Smartleader · o que o passo "Usar base de competências"
   do modal de criação lista (`GET evaluation/competencies-base` na produção). */

interface BaseCompetence {
  id: string;
  name: string;
  description: string;
  behaviors: { name: string; description: string }[];
}

export const COMPETENCE_BASE: BaseCompetence[] = [
  {
    id: 'base-1',
    name: 'Comunicação',
    description: 'Transmite ideias com clareza e escuta ativamente.',
    behaviors: [
      { name: 'Clareza na comunicação', description: 'Expressa ideias de forma objetiva, oral e escrita.' },
      { name: 'Escuta ativa', description: 'Ouve com atenção e considera o ponto de vista do outro.' },
      { name: 'Feedback construtivo', description: 'Dá e recebe feedback de forma respeitosa.' },
    ],
  },
  {
    id: 'base-2',
    name: 'Trabalho em equipe',
    description: 'Colabora com colegas para alcançar objetivos comuns.',
    behaviors: [
      { name: 'Colaboração', description: 'Compartilha conhecimento e apoia os colegas.' },
      { name: 'Respeito à diversidade', description: 'Valoriza opiniões e perfis diferentes.' },
    ],
  },
  {
    id: 'base-3',
    name: 'Foco no cliente',
    description: 'Entende e atende as necessidades do cliente interno e externo.',
    behaviors: [
      { name: 'Empatia com o cliente', description: 'Coloca-se no lugar do cliente ao tomar decisões.' },
      { name: 'Qualidade no atendimento', description: 'Resolve demandas com agilidade e cordialidade.' },
    ],
  },
  {
    id: 'base-4',
    name: 'Orientação para resultados',
    description: 'Persegue metas com disciplina e senso de dono.',
    behaviors: [
      { name: 'Cumprimento de metas', description: 'Entrega o combinado no prazo e com qualidade.' },
      { name: 'Senso de prioridade', description: 'Organiza o trabalho pelo que gera mais valor.' },
      { name: 'Persistência', description: 'Mantém o foco diante de obstáculos.' },
    ],
  },
  {
    id: 'base-5',
    name: 'Liderança',
    description: 'Inspira, desenvolve e orienta pessoas.',
    behaviors: [
      { name: 'Desenvolvimento da equipe', description: 'Apoia o crescimento de cada pessoa do time.' },
      { name: 'Tomada de decisão', description: 'Decide com base em dados e assume as consequências.' },
      { name: 'Exemplo', description: 'Age de acordo com o que orienta.' },
    ],
  },
  {
    id: 'base-6',
    name: 'Inovação',
    description: 'Propõe e testa novas formas de fazer.',
    behaviors: [
      { name: 'Criatividade', description: 'Traz ideias novas para problemas conhecidos.' },
      { name: 'Melhoria contínua', description: 'Busca aprimorar processos existentes.' },
    ],
  },
  {
    id: 'base-7',
    name: 'Resolução de problemas',
    description: 'Analisa causas e encontra soluções viáveis.',
    behaviors: [
      { name: 'Análise de causa', description: 'Investiga a origem antes de agir.' },
      { name: 'Autonomia', description: 'Resolve sem depender de orientação constante.' },
    ],
  },
  {
    id: 'base-8',
    name: 'Adaptabilidade',
    description: 'Ajusta-se a mudanças com equilíbrio.',
    behaviors: [
      { name: 'Flexibilidade', description: 'Aceita novas prioridades sem perder o ritmo.' },
      { name: 'Aprendizado contínuo', description: 'Busca novos conhecimentos por iniciativa própria.' },
    ],
  },
  {
    id: 'base-9',
    name: 'Planejamento e organização',
    description: 'Estrutura o trabalho para cumprir prazos.',
    behaviors: [
      { name: 'Gestão do tempo', description: 'Distribui as tarefas de forma realista.' },
      { name: 'Organização', description: 'Mantém informações e materiais acessíveis.' },
    ],
  },
  {
    id: 'base-10',
    name: 'Ética e integridade',
    description: 'Age com transparência e respeito às normas.',
    behaviors: [
      { name: 'Transparência', description: 'Comunica erros e riscos abertamente.' },
      { name: 'Conformidade', description: 'Segue as políticas e normas da empresa.' },
    ],
  },
  {
    id: 'base-11',
    name: 'Segurança no trabalho',
    description: 'Zela pela própria segurança e a dos colegas.',
    behaviors: [
      { name: 'Uso de EPI', description: 'Utiliza os equipamentos de proteção corretamente.' },
      { name: 'Prevenção', description: 'Identifica e reporta condições inseguras.' },
    ],
  },
  {
    id: 'base-12',
    name: 'Visão estratégica',
    description: 'Conecta o trabalho do dia a dia aos objetivos da empresa.',
    behaviors: [
      { name: 'Visão de negócio', description: 'Entende como a área contribui para o resultado.' },
      { name: 'Antecipação', description: 'Enxerga tendências e se prepara para elas.' },
    ],
  },
];

let sequence = 0;

function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${sequence}`;
}

/** Reparte 100 em `count` partes inteiras · a sobra vai para as primeiras (34, 33, 33). */
export function splitHundred(count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(100 / count);
  const rest = 100 - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
}

/** Cópia independente da base · editar na avaliação não altera o template. */
export function competencesFromBase(ids: string[]): Competence[] {
  const picked = COMPETENCE_BASE.filter((c) => ids.includes(c.id));
  const weights = splitHundred(picked.length);
  return picked.map((c, i) => {
    const behaviorWeights = splitHundred(c.behaviors.length);
    return {
      id: nextId('comp'),
      name: c.name,
      description: c.description,
      weight: weights[i],
      mandatoryJustificationScaleIds: [],
      behaviors: c.behaviors.map((b, j) => ({
        id: nextId('beh'),
        name: b.name,
        description: b.description,
        weight: behaviorWeights[j],
      })),
    };
  });
}

export { nextId };
