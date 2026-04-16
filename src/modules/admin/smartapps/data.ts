import type { PlanType, ProductStatus } from '../../../components/shared/SmartAppCard/SmartAppCard';

export interface MediaItem {
  type: 'image' | 'video' | 'youtube';
  src: string;
  alt?: string;
}

export type PricingCtaVariant = 'primary' | 'outline' | 'success';

export interface PricingPlan {
  id: string;
  name: string;
  monthlyPrice: string;
  priceSecondary?: string;
  recommended?: boolean;
  ctaLabel: string;
  ctaVariant: PricingCtaVariant;
  tagline: string;
  features: string[];
}

export type FeatureVisual = 'bi' | 'code' | 'realtime' | 'monitor' | 'security' | 'sync' | 'insight' | 'game' | 'assistant' | 'shop';

export interface SmartAppFeature {
  label: string;
  proOnly?: boolean;
  title?: string;
  description?: string;
  visual?: FeatureVisual;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SmartAppProduct {
  id: string;
  name: string;
  description: string;
  plan: PlanType;
  status: ProductStatus;
  iconGradientFrom: string;
  iconGradientTo: string;
  accentColor?: string;
  gradientFrom: string;
  gradientTo: string;
  iconName: 'pesquisas' | 'marketplace' | 'jornada' | 'sia' | 'connector';
  tagline: string;
  contentTitle: string;
  contentBlocks: { text?: string; heading?: string }[];
  features: SmartAppFeature[];
  mediaItems?: MediaItem[];
  steps: string[];
  pricingPlans?: PricingPlan[];
  faq?: FaqItem[];
}

export const SMART_APPS: SmartAppProduct[] = [
  {
    id: 'pesquisas',
    name: 'Pesquisas',
    description: 'A solução inovadora para impulsionar o engajamento e motivação dos seus colaboradores!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#f79009',
    iconGradientTo: '#ef6820',
    gradientFrom: '#1570ef',
    gradientTo: '#1849a9',
    iconName: 'pesquisas',
    tagline: 'Descubra como seus colaboradores estão se sentindo e tome decisões baseadas em dados.',
    contentTitle: 'Experimente o Básico, Alcance o Pro!',
    contentBlocks: [
      { text: 'Você já deu o primeiro passo, mas por que parar por aqui? Com o Plano Pro, você desbloqueia pesquisas ilimitadas para entender o que realmente move sua equipe.' },
      { text: 'Descubra como eles estão se sentindo hoje, amanhã e sempre que precisar!' },
      { text: 'Enquanto o Plano Básico oferece uma amostra valiosa, o Plano Pro vai muito além:' },
      { heading: 'Pesquisas de Clima Ilimitadas' },
      { text: 'Obtenha insights profundos sobre o ambiente de trabalho e identifique oportunidades de melhoria contínua.' },
      { heading: 'Pesquisas Pulse/Sentimentos e e-NPS/NPS Sem Limites' },
      { text: 'Acompanhe o engajamento e as preferências da sua equipe ao longo do ano.' },
      { heading: 'Planos de ação' },
      { text: 'Desenvolva estratégias personalizadas com base nos resultados das pesquisas e melhore a performance de sua equipe.' },
      { heading: 'Pesquisas externas' },
      { text: 'Convide pessoas de fora da sua equipe e amplie o alcance das suas pesquisas.' },
    ],
    features: [
      { label: 'Criação de pesquisas personalizadas' },
      { label: 'Acompanhamento de Engajamento das participações' },
      { label: 'Análise de resultados com relatórios dinâmicos' },
      { label: 'Pesquisas de Clima ilimitadas', proOnly: true },
      { label: 'Pesquisas Psicossociais ilimitadas', proOnly: true },
      { label: 'Pesquisas Pulse/Sentimentos ilimitadas', proOnly: true },
      { label: 'Pesquisas e-NPS/NPS ilimitadas', proOnly: true },
      { label: 'Pesquisas externas', proOnly: true },
      { label: 'Gestão de Planos de Ação', proOnly: true },
      { label: 'Questões condicionais', proOnly: true },
    ],
    mediaItems: [
      { type: 'image', src: 'https://placehold.co/960x540/eff8ff/1570ef?text=Pesquisas+—+Dashboard', alt: 'Dashboard de pesquisas' },
      { type: 'image', src: 'https://placehold.co/960x540/eff8ff/1570ef?text=Pesquisas+—+Relatórios', alt: 'Relatórios de engajamento' },
    ],
    steps: [
      'Configure sua primeira pesquisa em minutos',
      'Convide seus colaboradores para participar',
      'Analise os resultados e crie planos de ação',
    ],
  },
  {
    id: 'jornada',
    name: 'Jornada',
    description: 'Aumente o engajamento das atividades de gestão com a Jornada Gamificada Smartleader!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#ef6820',
    iconGradientTo: '#f04438',
    gradientFrom: '#079455',
    gradientTo: '#067647',
    iconName: 'jornada',
    tagline: 'Transforme as tarefas diárias de liderança em missões gamificadas que engajam todo o time.',
    contentTitle: 'Gamifique a gestão do seu time!',
    contentBlocks: [
      { text: 'Imagine transformar atividades rotineiras em desafios com avatares, emblemas, rankings e níveis. Com o Módulo Jornada Smartleader, você pode fazer isso acontecer em apenas alguns passos.' },
      { text: 'Teste com o plano grátis ou assine o plano PRO e experimente uma jornada gamificada completa.' },
      { heading: 'Avatares e emblemas' },
      { text: 'Personalize a experiência dos colaboradores com avatares únicos e emblemas de conquista.' },
      { heading: 'Rankings e níveis' },
      { text: 'Crie competição saudável entre equipes com rankings dinâmicos e sistema de progressão por níveis.' },
      { heading: 'Missões personalizadas' },
      { text: 'Defina missões alinhadas aos objetivos da sua empresa e acompanhe o progresso em tempo real.' },
    ],
    features: [
      { label: 'Criação de Jornadas gamificadas' },
      { label: 'Uso de Avatares, emblemas, ranking e níveis' },
      { label: 'Missões e desafios para o time' },
      { label: 'Inclusão de até 10 usuários na jornada' },
      { label: 'Jornadas ilimitadas', proOnly: true },
      { label: 'Usuários ilimitados', proOnly: true },
      { label: 'Novas funcionalidades do Módulo sem custos', proOnly: true },
    ],
    mediaItems: [
      { type: 'image', src: 'https://placehold.co/960x540/fef0c7/ef6820?text=Jornada+—+Gamificação', alt: 'Jornada gamificada' },
    ],
    steps: [
      'Crie sua primeira jornada gamificada',
      'Defina missões e recompensas para o time',
      'Acompanhe o ranking e engajamento dos participantes',
    ],
  },
  {
    id: 'marketplace',
    name: 'Marketplace',
    description: 'Programa de recompensas personalizado para seus colaboradores trocarem pontos por produtos e benefícios.',
    plan: 'basic',
    status: 'default',
    iconGradientFrom: '#17b26a',
    iconGradientTo: '#079455',
    gradientFrom: '#f79009',
    gradientTo: '#ef6820',
    iconName: 'marketplace',
    tagline: 'Crie uma cultura de reconhecimento com recompensas que seus colaboradores realmente valorizam.',
    contentTitle: 'Recompense quem faz a diferença!',
    contentBlocks: [
      { text: 'O Smartleader Marketplace cria um programa de recompensas personalizado, permitindo que os funcionários troquem os pontos acumulados por produtos físicos, serviços e benefícios exclusivos.' },
      { heading: 'Catálogo personalizado' },
      { text: 'Cadastre seus próprios produtos, itens de fornecedores parceiros ou prêmios intangíveis, como folgas extras e oportunidades de desenvolvimento profissional.' },
      { heading: 'Engajamento real' },
      { text: 'Os colaboradores escolhem as recompensas que mais os motivam, fortalecendo a cultura de reconhecimento na sua organização.' },
      { heading: 'Resultados mensuráveis' },
      { text: 'Aumente a produtividade, a retenção de talentos e a satisfação no trabalho com um sistema de recompensas que funciona.' },
    ],
    features: [
      { label: 'Criação e gestão de produtos no catálogo' },
      { label: 'Inclusão de usuários ilimitada' },
      { label: 'Histórico de Transação' },
      { label: 'Cadastro de Créditos para usuários' },
      { label: 'Ativação e Inativação de produtos' },
      { label: 'Fluxo de aprovação' },
      { label: 'Criação de produtos ilimitados', proOnly: true },
      { label: 'Cadastro de imagens para os produtos', proOnly: true },
      { label: 'Treinamento do Módulo', proOnly: true },
    ],
    mediaItems: [
      { type: 'image', src: 'https://placehold.co/960x540/ecfdf3/079455?text=Marketplace+—+Catálogo', alt: 'Catálogo de produtos' },
      { type: 'image', src: 'https://placehold.co/960x540/ecfdf3/079455?text=Marketplace+—+Recompensas', alt: 'Sistema de recompensas' },
    ],
    steps: [
      'Cadastre seus produtos e defina valores em pontos',
      'Distribua créditos para seus colaboradores',
      'Acompanhe as trocas e gerencie o catálogo',
    ],
  },
  {
    id: 'sia',
    name: 'SIA',
    description: 'Desbloqueie todo o potencial e economize tempo. Potencialize sua rotina com o Smartleader IA!',
    plan: 'pro',
    status: 'default',
    iconGradientFrom: '#202939',
    iconGradientTo: '#59729f',
    gradientFrom: '#252b37',
    gradientTo: '#0a0d12',
    iconName: 'sia',
    tagline: 'Potencialize sua rotina com IA - conselhos práticos, análises e orientações em segundos.',
    contentTitle: 'Sua inteligência artificial de gestão',
    contentBlocks: [
      { text: 'Facilite sua rotina com nossa Inteligência Artificial em apenas alguns passos. Assine o plano PRO para ter uma experiência 360° com nossos serviços.' },
      { heading: 'Feedbacks e PDIs inteligentes' },
      { text: 'O SIA oferece apoio na criação de Feedbacks, PDIs e Avaliações com sugestões personalizadas baseadas no contexto da sua equipe.' },
      { heading: 'Orientação para líderes' },
      { text: 'Conselhos práticos para líderes, orientação para resolver problemas complexos e dicas sobre gestão de pessoas e desempenho.' },
      { heading: 'Respostas instantâneas' },
      { text: 'Tire qualquer dúvida sobre gestão em segundos. O SIA está disponível sempre que você precisar.' },
    ],
    features: [
      { label: 'Apoio na criação de Feedbacks, PDIs e Avaliações' },
      { label: 'Conselhos práticos para líderes' },
      { label: 'Orientação para resolver problemas complexos' },
      { label: 'Dicas sobre gestão de pessoas e desempenho' },
      { label: 'Respostas instantâneas para qualquer dúvida' },
      { label: 'Sem limite de prompts (perguntas)', proOnly: true },
      { label: 'Utilize por tempo indeterminado', proOnly: true },
      { label: 'IA personalizada para suas demandas', proOnly: true },
      { label: 'SIA Assistente: Bot inteligente com respostas personalizadas', proOnly: true },
    ],
    mediaItems: [
      { type: 'youtube', src: 'https://www.youtube.com/watch?v=A8H5WyFUXxk', alt: 'SIA - Smartleader IA' },
      { type: 'image', src: 'https://placehold.co/960x540/fffaeb/f79009?text=SIA+—+Assistente+IA', alt: 'SIA Assistente' },
    ],
    steps: [
      'Ative o SIA e configure os usuários',
      'Faça suas primeiras perguntas sobre gestão',
      'Integre o SIA no dia a dia do seu time',
    ],
  },
  {
    id: 'connector',
    name: 'Smart Connector API',
    description: 'Endpoints REST para consumir dados do Smartleader na sua ferramenta de BI ou sistema proprietário.',
    plan: 'basic',
    status: 'new',
    iconGradientFrom: '#7c3aed',
    iconGradientTo: '#5b21b6',
    accentColor: '#7c3aed',
    gradientFrom: '#7c3aed',
    gradientTo: '#5b21b6',
    iconName: 'connector',
    tagline: 'Endpoints REST para consumo de dados de gestão de pessoas em ferramentas de BI, sistemas proprietários e integrações com folha de pagamento.',
    contentTitle: 'Seus dados, onde você precisa',
    contentBlocks: [
      { heading: 'Sincronização com sistema de folha' },
      { text: 'Mantenha a base de colaboradores sempre atualizada via endpoint sync-users. Admissões, desligamentos e alterações refletem automaticamente do seu sistema de folha para o Smartleader.' },
      { heading: 'Endpoints exclusivos por relatório' },
      { text: 'Cada relatório do Smartleader tem uma rota dedicada, facilitando a organização das chamadas na sua ferramenta.' },
      { heading: 'Estado atual a cada chamada' },
      { text: 'As respostas retornam os dados no instante da consulta, sem caches intermediários. A frequência de consumo fica sob seu controle.' },
      { heading: 'Segurança e rastreabilidade' },
      { text: 'Autenticação padrão da API Smartleader, auditoria completa de requisições e rate limiting ajustado ao plano contratado.' },
    ],
    features: [
      {
        label: 'Endpoints prontos para consumo em Power BI, Tableau, Looker e sistemas proprietários',
        title: 'Pronto para consumo em BI',
        description: 'Endpoints REST que você consome em Power BI, Tableau, Looker ou qualquer sistema que leia API.',
        visual: 'bi',
      },
      {
        label: 'Construa sua integração com a folha de pagamento usando a API e elimine a manutenção manual de dados.',
        title: 'Base de colaboradores sempre sincronizada',
        description: 'Use o endpoint sync-users para construir sua integração com a folha de pagamento e manter os dados de colaboradores atualizados automaticamente.',
        visual: 'sync',
      },
      {
        label: 'Resposta com o estado atual a cada chamada',
        title: 'Estado atual a cada chamada',
        description: 'Cada requisição retorna o dado no instante da consulta, sem caches intermediários do nosso lado.',
        visual: 'realtime',
      },
      {
        label: 'Um endpoint exclusivo por relatório',
        title: 'Endpoint por relatório',
        description: 'Cada relatório com sua própria rota, isolada e independente.',
        visual: 'code',
      },
      {
        label: 'Painel de monitoramento de consumo',
        title: 'Painel de consumo',
        description: 'Volume trafegado, projeção de custos e limites visíveis diretamente no painel.',
        visual: 'monitor',
      },
      {
        label: 'Segurança via autenticação padrão da API Smartleader',
        title: 'Segurança em cada requisição',
        description: 'Auth padrão da API Smartleader, auditoria de chamadas e rate limiting por plano.',
        visual: 'security',
      },
      { label: 'Conexão direta via API', proOnly: true },
      { label: 'Exportação automática de dados', proOnly: true },
      { label: 'Suporte dedicado para integração', proOnly: true },
    ],
    mediaItems: [
      {
        type: 'video',
        src: '/assets/videos/smartapps/connector/connector-hero.mov',
        alt: 'Smart Connector API em uso',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/payroll-sync.svg',
        alt: 'Fluxo de sincronização entre sistema de folha e Smartleader via endpoint sync-users',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/performance-extract.svg',
        alt: 'Extração de avaliações de desempenho e Matriz 9Box para ferramenta de BI',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/goals-extract.svg',
        alt: 'Extração de Metas e OKRs (individual e por área) para painel de gestão',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/engagement-extract.svg',
        alt: 'Extração de Feedback contínuo e Pesquisas de clima para analytics de engajamento',
      },
      {
        type: 'image',
        src: '/assets/images/smartapps/connector/usage-panel.svg',
        alt: 'Painel de consumo mostrando volume utilizado, projeção de custos e alerta de pacote CAP',
      },
    ],
    steps: [
      'Configure a conexão com sua ferramenta de BI',
      'Selecione os dados que deseja exportar',
      'Visualize seus dashboards integrados',
    ],
    faq: [
      {
        question: 'Como funciona a contratação?',
        answer: 'Ao clicar em Contratar, o acesso é liberado automaticamente e a cobrança fica programada para o próximo ciclo. Você pode começar a construir sua integração no mesmo dia, sem esperar.',
      },
      {
        question: 'Como funciona a sincronização com o sistema de folha?',
        answer: 'Você usa o endpoint sync-users para construir sua integração entre o seu sistema de folha e o Smartleader. A frequência e os campos sincronizados ficam sob seu controle, mantendo a base sempre atualizada com admissões, desligamentos, mudanças de cargo, área e líder direto.',
      },
      {
        question: 'Com quais sistemas de folha posso integrar?',
        answer: 'Qualquer sistema de folha que exponha dados via API, banco, exportação CSV ou JSON. Como você constrói a integração do seu lado, fica livre para usar TOTVS, Senior, Sankhya, ADP, Apdata ou um sistema proprietário. Nossa responsabilidade é receber os dados pelo sync-users.',
      },
      {
        question: 'A sincronização com a folha é bidirecional?',
        answer: 'O endpoint sync-users recebe dados do seu sistema de folha para atualizar a base de colaboradores no Smartleader. Caso queira o caminho inverso (enviar dados do Smartleader para a folha), use os endpoints de relatórios para extrair e alimente seu sistema do seu lado.',
      },
      {
        question: 'Quais dados posso consumir via API?',
        answer: 'Avaliações de desempenho, Metas e OKRs (individual e por área), Matriz 9Box, Feedback contínuo (colaborador e área), PDI, LMS/Treinamentos, Pesquisas de clima e sincronização de usuários para integração com folha. Cada relatório tem um endpoint dedicado.',
      },
      {
        question: 'O que acontece se eu ultrapassar o limite do meu plano?',
        answer: 'Você pode contratar pacotes adicionais de CAP (Consumption Add-on Package) sob demanda, sem precisar trocar de plano. O acesso continua ativo e o consumo extra entra na próxima cobrança.',
      },
      {
        question: 'Como acompanho o consumo do plano?',
        answer: 'Pela área de Uso (em breve no painel), com volume trafegado em tempo real, projeção de custos e alertas conforme você se aproxima do limite contratado. Sem surpresa no fechamento.',
      },
      {
        question: 'Os dados retornados são em tempo real?',
        answer: 'Sim. Cada chamada à API retorna o estado atual da plataforma no momento da consulta, sem caches intermediários do nosso lado. A frequência de consumo fica sob seu controle.',
      },
      {
        question: 'A Matriz 9Box considera múltiplas calibrações no ano?',
        answer: 'Sim. Como podem haver várias matrizes ao longo do ano, o retorno é baseado no ano informado, trazendo a evolução dentro desse período. Inclui posição original e calibrada por colaborador.',
      },
      {
        question: 'Posso filtrar avaliações por colaborador ou ciclo específico?',
        answer: 'Nesta versão, o retorno das Avaliações de desempenho é consolidado por ano. Filtros adicionais (colaborador, ciclo, dimensões customizadas) podem ser evoluídos sob demanda conforme a necessidade do seu cenário.',
      },
      {
        question: 'Como o endpoint trata pesquisas de clima anônimas?',
        answer: 'Para pesquisas anônimas, garantimos que os dados retornados respeitam todos os critérios de anonimização da plataforma. O endpoint permite filtrar por tipo de pesquisa, além do ano.',
      },
      {
        question: 'Como o endpoint considera "equipe" em Metas e OKRs?',
        answer: 'Atualmente, equipe é considerada como área organizacional. Caso seu cenário precise de outro agrupamento (time direto, estrutura por gestor ou modelo customizado), conversamos para evoluir o endpoint conforme a sua estrutura.',
      },
      {
        question: 'Quais ferramentas de BI são compatíveis?',
        answer: 'Qualquer ferramenta que consuma REST: Power BI, Tableau, Looker, Metabase, Qlik, Google Data Studio ou seu sistema proprietário. A construção da integração fica do seu lado, usando nossa API como fonte de dados.',
      },
    ],
    pricingPlans: [
      {
        id: 'basic',
        name: 'Basic',
        monthlyPrice: 'Grátis',
        priceSecondary: 'sem cartão de crédito',
        ctaLabel: 'Ativar grátis',
        ctaVariant: 'success',
        tagline: 'Ideal para validar a integração técnica e explorar os endpoints do Smartleader.',
        features: [
          'Até 5.000 registros/mês',
          'Endpoints BI completos',
          'Documentação de integração',
          'Suporte via base de conhecimento',
        ],
      },
      {
        id: 'starter',
        name: 'Starter',
        monthlyPrice: 'R$ 599',
        priceSecondary: 'ou R$ 5,99 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Perfeito para equipes pequenas começando a consumir dados em BI.',
        features: [
          'Até 100.000 registros/mês',
          'Monitoramento de consumo',
          'Endpoints BI completos',
          'Suporte por chat',
        ],
      },
      {
        id: 'growth',
        name: 'Growth',
        monthlyPrice: 'R$ 1.099',
        priceSecondary: 'ou R$ 2,20 por 1.000 registros',
        recommended: true,
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Ideal para empresas em crescimento que precisam escalar análises.',
        features: [
          'Inclui tudo do Starter, e mais:',
          'Até 500.000 registros/mês',
          'Suporte prioritário',
          'Dashboard de consumo avançado',
        ],
      },
      {
        id: 'scale',
        name: 'Scale',
        monthlyPrice: 'R$ 1.799',
        priceSecondary: 'ou R$ 1,80 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Para operações consolidadas de BI com alto volume de consulta.',
        features: [
          'Inclui tudo do Growth, e mais:',
          'Até 1 milhão de registros/mês',
          'Auditoria de endpoints',
        ],
      },
      {
        id: 'pro',
        name: 'Pro',
        monthlyPrice: 'R$ 3.890',
        priceSecondary: 'ou R$ 0,78 por 1.000 registros',
        ctaLabel: 'Contratar',
        ctaVariant: 'outline',
        tagline: 'Alto volume com o melhor custo unitário do mercado.',
        features: [
          'Inclui tudo do Scale, e mais:',
          'Até 5 milhões de registros/mês',
          'Suporte dedicado',
          'Integrações customizadas',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        monthlyPrice: 'Sob consulta',
        priceSecondary: 'volumes customizados',
        ctaLabel: 'Falar com consultor',
        ctaVariant: 'outline',
        tagline: 'Para grandes organizações com requisitos específicos de SLA e volume.',
        features: [
          'Inclui tudo do Pro, e mais:',
          'Volume acima de 5 milhões/mês',
          'SLA 99.9% sob medida',
          'Account manager dedicado',
        ],
      },
    ],
  },
];
