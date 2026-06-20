import type { RoteiroTopic } from './workflows';

/* Roteiros prontos pra importar numa etapa do workflow · tópicos + perguntas
   mocados pra demonstração (counts batem o Figma 117-16468). Store mutável de
   módulo · "substituir" / "salvar como novo" no fluxo de importar refletem aqui
   na próxima abertura do modal. Mock de sessão · reseta no reload. */

export interface RoteiroTemplate {
  id: string;
  name: string;
  topics: RoteiroTopic[];
}

/* Seed declarativo · perguntas como string · ids gerados deterministicamente
   no build do store (`<tplId>-t<topic>-q<question>`). */
interface SeedTopic {
  title: string;
  questions: string[];
}
interface SeedTemplate {
  id: string;
  name: string;
  topics: SeedTopic[];
}

const SEED: SeedTemplate[] = [
  {
    id: 'bate-papo-inicial',
    name: 'Bate papo inicial',
    topics: [
      {
        title: 'Apresentação inicial',
        questions: [
          'Gostaria de agradecer por seu interesse na nossa vaga de [Nome da Vaga].',
          'Para começar, vou dar uma breve visão geral sobre nossa empresa. [Breve descrição da empresa]',
          'Nosso objetivo hoje é conhecer melhor sua experiência e entender como ela se alinha com o que estamos procurando.',
        ],
      },
      {
        title: 'Experiência profissional',
        questions: [
          'Pode nos contar um pouco sobre sua experiência mais recente e suas principais responsabilidades?',
          'Quais foram suas principais conquistas nessa função?',
          'Como sua experiência anterior se relaciona com o que estamos procurando para esta posição?',
        ],
      },
      {
        title: 'Habilidades e competências',
        questions: [
          'Quais habilidades você acredita serem mais importantes para esta posição?',
          'Pode dar exemplos de como você aplicou essas habilidades em projetos anteriores?',
          'Como você lida com prazos apertados e pressão no trabalho?',
        ],
      },
    ],
  },
  {
    id: 'conversa-gestor-design',
    name: 'Conversa com Gestor (Design)',
    topics: [
      {
        title: 'Processo de design',
        questions: [
          'Pode descrever seu processo de design, do briefing à entrega?',
          'Como você equilibra as necessidades do usuário com as restrições de negócio?',
          'Que ferramentas de design você usa no dia a dia e por quê?',
        ],
      },
      {
        title: 'Colaboração',
        questions: [
          'Como é a sua relação com desenvolvedores durante o handoff?',
          'Conte sobre um feedback difícil que você recebeu e como reagiu.',
          'Como você defende uma decisão de design para stakeholders não-técnicos?',
        ],
      },
      {
        title: 'Portfólio',
        questions: [
          'Escolha um projeto do seu portfólio e explique o problema que resolveu.',
          'Qual foi o impacto mensurável desse trabalho?',
          'O que você faria diferente se refizesse esse projeto hoje?',
        ],
      },
    ],
  },
  {
    id: 'conversa-gestor-produto',
    name: 'Conversa com Gestor (Produto)',
    topics: [
      {
        title: 'Visão de produto',
        questions: [
          'Como você define o sucesso de um produto?',
          'Conte sobre uma decisão de produto que você tomou com dados limitados.',
          'Como você prioriza o backlog quando tudo parece urgente?',
        ],
      },
      {
        title: 'Descoberta',
        questions: [
          'Como você valida uma hipótese antes de investir em desenvolvimento?',
          'Que métodos de pesquisa com usuários você costuma usar?',
          'Conte sobre uma feature que você decidiu NÃO construir.',
        ],
      },
      {
        title: 'Métricas',
        questions: [
          'Quais métricas você acompanha no dia a dia?',
          'Como você diferencia métricas de vaidade de métricas acionáveis?',
          'Descreva um experimento (A/B ou similar) que você conduziu.',
        ],
      },
      {
        title: 'Stakeholders',
        questions: [
          'Como você alinha expectativas entre design, engenharia e negócio?',
          'Conte sobre um conflito de prioridades e como resolveu.',
          'Como você comunica um roadmap para a liderança?',
        ],
      },
      {
        title: 'Liderança',
        questions: [
          'Como você apoia o crescimento do time de produto?',
          'Descreva seu estilo de tomada de decisão.',
          'Como você lida com um lançamento que não atingiu o resultado esperado?',
        ],
      },
    ],
  },
  {
    id: 'teste-de-ux',
    name: 'Teste de UX',
    topics: [
      {
        title: 'Heurísticas',
        questions: [
          'Avalie esta tela: que problemas de usabilidade você identifica?',
          'Quais princípios de UX guiam as suas avaliações?',
          'Como você prioriza os problemas encontrados?',
        ],
      },
      {
        title: 'Pesquisa',
        questions: [
          'Como você planejaria um teste de usabilidade para este fluxo?',
          'Quantos participantes você recrutaria e por quê?',
          'Como você transforma achados de pesquisa em recomendações?',
        ],
      },
      {
        title: 'Acessibilidade',
        questions: [
          'Que critérios de acessibilidade você verifica em uma interface?',
          'Como você garante contraste e navegação por teclado adequados?',
          'Conte sobre uma melhoria de acessibilidade que você implementou.',
        ],
      },
      {
        title: 'Prototipagem',
        questions: [
          'Em que momento você prototipa em baixa vs alta fidelidade?',
          'Como você testa um protótipo com usuários reais?',
          'Como você itera a partir do feedback do teste?',
        ],
      },
    ],
  },
  {
    id: 'oferta-final-cs',
    name: 'Oferta final (CS)',
    topics: [
      {
        title: 'Expectativas',
        questions: [
          'O que te motivou a se candidatar para esta vaga?',
          'Quais são suas expectativas de carreira para os próximos anos?',
          'O que é mais importante para você num novo trabalho?',
        ],
      },
      {
        title: 'Remuneração',
        questions: [
          'Qual é a sua pretensão salarial?',
          'Como você avalia o pacote de benefícios oferecido?',
          'Há flexibilidade quanto ao formato de contratação?',
        ],
      },
      {
        title: 'Disponibilidade',
        questions: [
          'Qual seria a sua data de disponibilidade para início?',
          'Você tem algum compromisso que impacte a jornada de trabalho?',
          'Como está o seu processo com outras empresas no momento?',
        ],
      },
      {
        title: 'Cultura',
        questions: [
          'O que você sabe sobre a nossa cultura e os nossos valores?',
          'Descreva o ambiente de trabalho em que você rende melhor.',
          'Como você lida com mudanças e ambiguidade?',
        ],
      },
      {
        title: 'Dúvidas',
        questions: [
          'Que dúvidas você tem sobre a vaga ou a empresa?',
          'Há algo que gostaria de saber sobre o time?',
          'Como podemos tornar a sua decisão mais fácil?',
        ],
      },
      {
        title: 'Próximos passos',
        questions: [
          'Vamos alinhar os próximos passos do processo.',
          'Você confirma os dados para o envio da proposta?',
          'Qual o melhor canal para mantermos contato?',
        ],
      },
    ],
  },
  {
    id: 'conversa-time-produto',
    name: 'Conversa com time (Produto)',
    topics: [
      {
        title: 'Fit técnico',
        questions: [
          'Como você colabora com produto e design no dia a dia?',
          'Conte sobre uma entrega em que o time superou um desafio técnico.',
          'Como você lida com débito técnico?',
        ],
      },
      {
        title: 'Comunicação',
        questions: [
          'Como você comunica bloqueios para o time?',
          'Descreva a sua experiência com cerimônias ágeis.',
          'Como você dá e recebe feedback entre pares?',
        ],
      },
      {
        title: 'Qualidade',
        questions: [
          "O que significa 'pronto' para você numa entrega?",
          'Como você garante qualidade antes de subir para produção?',
          'Conte sobre um bug crítico que você ajudou a resolver.',
        ],
      },
      {
        title: 'Autonomia',
        questions: [
          'Como você se organiza quando recebe uma tarefa ampla?',
          'Descreva uma decisão que você tomou sem precisar de aprovação.',
          'Como você prioriza quando há várias demandas ao mesmo tempo?',
        ],
      },
      {
        title: 'Aprendizado',
        questions: [
          'Como você se mantém atualizado na sua área?',
          'Conte sobre algo novo que você aprendeu recentemente.',
          'Como você compartilha conhecimento com o time?',
        ],
      },
      {
        title: 'Colaboração',
        questions: [
          'Como você ajuda alguém do time que está travado?',
          'Descreva um momento em que você mudou de ideia após ouvir um colega.',
          'O que faz um time funcionar bem para você?',
        ],
      },
      {
        title: 'Cultura',
        questions: [
          'O que você valoriza no ambiente de um time?',
          'Como você reage a prazos que mudam de última hora?',
          'O que te deixa empolgado para trabalhar com a gente?',
        ],
      },
    ],
  },
  {
    id: 'analise-de-feedback',
    name: 'Análise de Feedback',
    topics: [
      {
        title: 'Coleta',
        questions: [
          'Como você coleta feedback dos usuários hoje?',
          'Que canais você considera mais confiáveis e por quê?',
          'Como você diferencia um feedback pontual de um padrão recorrente?',
          'Como você lida com feedbacks contraditórios?',
        ],
      },
      {
        title: 'Análise',
        questions: [
          'Como você organiza e categoriza grandes volumes de feedback?',
          'Que sinais te indicam que um problema é prioritário?',
          'Como você conecta feedback a métricas de produto?',
        ],
      },
      {
        title: 'Ação',
        questions: [
          'Como você transforma feedback em itens acionáveis?',
          'Como você comunica de volta ao usuário o que foi feito?',
          'Conte sobre uma mudança que nasceu diretamente de um feedback.',
        ],
      },
    ],
  },
];

function buildFromSeed(seed: SeedTemplate): RoteiroTemplate {
  return {
    id: seed.id,
    name: seed.name,
    topics: seed.topics.map((t, ti) => ({
      id: `${seed.id}-t${ti}`,
      title: t.title,
      questions: t.questions.map((text, qi) => ({ id: `${seed.id}-t${ti}-q${qi}`, text })),
    })),
  };
}

/* Store mutável de módulo (mock de sessão). */
let templates: RoteiroTemplate[] = SEED.map(buildFromSeed);

let cloneSeq = 0;
/* Clona tópicos+perguntas com ids frescos · evita colisão de key no
   builder/dnd-kit e desacopla referências do store das do estado vivo. */
export function instantiateRoteiroTopics(topics: RoteiroTopic[]): RoteiroTopic[] {
  cloneSeq += 1;
  return topics.map((t, ti) => ({
    id: `imp-${cloneSeq}-t${ti}`,
    title: t.title,
    questions: t.questions.map((q, qi) => ({ id: `imp-${cloneSeq}-t${ti}-q${qi}`, text: q.text })),
  }));
}

export function getRoteiroTemplates(): RoteiroTemplate[] {
  return templates;
}

export function getRoteiroTemplate(id: string): RoteiroTemplate | undefined {
  return templates.find((t) => t.id === id);
}

/* "Substituir" · troca os tópicos de um template existente (clona com ids frescos). */
export function updateRoteiroTemplate(id: string, topics: RoteiroTopic[]): void {
  templates = templates.map((t) =>
    t.id === id ? { ...t, topics: instantiateRoteiroTopics(topics) } : t,
  );
}

let customSeq = 0;
/* "Salvar como novo" · adiciona um template novo no fim da lista. */
export function addRoteiroTemplate(name: string, topics: RoteiroTopic[]): RoteiroTemplate {
  customSeq += 1;
  const tpl: RoteiroTemplate = {
    id: `custom-${customSeq}`,
    name: name.trim(),
    topics: instantiateRoteiroTopics(topics),
  };
  templates = [...templates, tpl];
  return tpl;
}

export function countTopics(topics: RoteiroTopic[]): number {
  return topics.length;
}

export function countQuestions(topics: RoteiroTopic[]): number {
  return topics.reduce(
    (sum, t) => sum + t.questions.filter((q) => q.text.trim().length > 0).length,
    0,
  );
}
