import { Icon } from '@smartleader/ui';
import type { NavigationConfig } from './types';
import { UNIVERSITY_ENABLED } from '../features';

export const adminNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <Icon name="home-01" variant="single" strokeWidth={1.5} /> },
    { id: 'reunioes', label: 'Reuniões', icon: <Icon name="calendar-check-01" variant="single" strokeWidth={1.5} /> },
    {
      id: 'metas', label: 'Metas', icon: <Icon name="target-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        {
          id: 'metas-group', label: 'Metas',
          children: [
            { id: 'metas-lista', label: 'Lista' },
            { id: 'metas-ciclos', label: 'Ciclos' },
            { id: 'metas-pendencias', label: 'Pendências' },
          ],
        },
        { id: 'okrs', label: 'OKR' },
      ],
    },
    {
      id: 'equipe', label: 'Equipe', icon: <Icon name="users-02" variant="single" strokeWidth={1.5} />,
      subMenu: [
        { id: 'colaboradores', label: 'Colaboradores' },
        { id: 'hierarquia', label: 'Organograma' },
        { id: 'turnover', label: 'Turnover' },
        { id: 'recrutamento', label: 'Recrutamento', badge: 'Novo' },
      ],
    },
    {
      id: 'feedback', label: 'Feedback', icon: <Icon name="message-circle-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        {
          id: 'resultados-fb', label: 'Resultados',
          children: [
            { id: 'fb-overview', label: 'Overview' },
            { id: 'fb-engajamento', label: 'Engajamento' },
            { id: 'fb-relatorios', label: 'Relatórios' },
          ],
        },
        {
          id: 'feedbacks-group', label: 'Feedbacks',
          children: [
            { id: 'fb-oferecidos', label: 'Oferecidos' },
            { id: 'fb-solicitados', label: 'Solicitados' },
            { id: 'fb-empresa', label: 'Da empresa' },
          ],
        },
      ],
    },
    {
      id: 'desempenho', label: 'Desempenho', icon: <Icon name="bar-chart-04" variant="single" strokeWidth={1.5} />,
      subMenu: [
        { id: 'formularios', label: 'Formulários' },
        { id: 'avaliacoes', label: 'Avaliações' },
        { id: 'avaliacao-massa', label: 'Av. Massa', badge: 'Novo' },
        {
          id: 'avaliacoes-expressas', label: 'Av. Expressa',
          children: [
            { id: 'ae-dashboard', label: 'Dashboard' },
            { id: 'ae-avaliacoes', label: 'Avaliações' },
            { id: 'ae-pendentes', label: 'Avaliações pendentes' },
            { id: 'ae-automatizadas', label: 'Avaliações automatizadas' },
            { id: 'ae-configuracoes', label: 'Configurações' },
          ],
        },
      ],
    },
    {
      id: 'potencial', label: 'Potencial', icon: <Icon name="rocket-02" variant="single" strokeWidth={1.5} />,
      subMenu: [
        { id: 'matrizes', label: 'Matrizes' },
        { id: 'sucessao', label: 'Sucessão' },
      ],
    },
    {
      id: 'treinamento', label: UNIVERSITY_ENABLED ? 'Universidade' : 'Treinamento', icon: <Icon name="graduation-hat-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        {
          id: 'resultados-tr', label: 'Resultados',
          children: [
            { id: 'tr-overview', label: 'Overview' },
            { id: 'tr-relatorios', label: 'Relatórios' },
          ],
        },
        /* Itens da Universidade Corporativa · desligados no protótipo (src/config/features.ts). */
        ...(UNIVERSITY_ENABLED ? [{ id: 'uc-academias', label: 'Academias' }] : []),
        { id: 'turmas-group', label: 'Turmas', children: [
          { id: 'turmas', label: 'Turmas' },
          { id: 'tr-turmas-validacoes', label: 'Validações' },
        ] },
        {
          id: 'conteudos-group', label: 'Conteúdos',
          children: [
            { id: 'tr-conteudos', label: 'Conteúdos' },
            { id: 'tr-validacoes', label: 'Validações' },
            { id: 'tr-categorias', label: 'Categorias' },
          ],
        },
        { id: 'trilhas', label: 'Trilhas' },
        {
          id: 'avaliacoes-tr', label: 'Avaliações',
          children: [
            { id: 'tr-reacao', label: 'Reação' },
            { id: 'tr-eficacia', label: 'Eficácia' },
          ],
        },
        { id: 'facilitador', label: 'Facilitador', badge: 'Novo' },
        ...(UNIVERSITY_ENABLED
          ? [
              { id: 'uc-universidade', label: 'Universidade' },
              { id: 'uc-configuracoes', label: 'Configurações' },
              { id: 'uc-acesso', label: 'Acesso à universidade' },
            ]
          : []),
      ],
    },
    { id: 'pesquisas', label: 'Pesquisas', icon: <Icon name="clipboard-check" variant="single" strokeWidth={1.5} /> },
    {
      id: 'gamificacao', label: 'Gamificação', icon: <Icon name="trophy-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        {
          id: 'jornada', label: 'Jornada',
          children: [
            { id: 'jornada-ciclos', label: 'Ciclos' },
            { id: 'jornada-moeda', label: 'Configurar Moeda' },
          ],
        },
        { id: 'marketplace', label: 'Marketplace' },
      ],
    },
    {
      id: 'ouvidoria', label: 'Ouvidoria', icon: <Icon name="headphones-03" variant="duo" />,
      subMenu: [
        { id: 'ouvidoria-resultados', label: 'Resultados' },
        { id: 'ouvidoria-tickets', label: 'Tickets' },
        { id: 'ouvidoria-config', label: 'Configurações' },
      ],
    },
  ],
  footerNavItems: [
    { id: 'smartboarding', label: 'Onboarding', icon: <Icon name="heart-hand" variant="duo" /> },
    { id: 'smartapps', label: 'SmartApps', icon: <Icon name="grid-01" variant="single" strokeWidth={1.5} /> },
  ],
};
