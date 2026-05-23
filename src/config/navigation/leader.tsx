import { Icon } from '@smartleader/ui';
import type { NavigationConfig } from './types';

export const leaderNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <Icon name="home-01" variant="duo" /> },
    { id: 'reunioes', label: 'Reuniões', icon: <Icon name="calendar-check-01" variant="duo" /> },
    {
      id: 'metas', label: 'Metas', icon: <Icon name="target-01" variant="duo" />,
      subMenu: [
        {
          id: 'metas-group', label: 'Metas',
          children: [
            { id: 'metas-lista', label: 'Lista' },
            { id: 'metas-ciclos', label: 'Ciclos' },
            { id: 'metas-pendencias', label: 'Pendências' },
          ],
        },
        { id: 'okrs', label: 'OKRs' },
      ],
    },
    {
      id: 'equipe', label: 'Equipe', icon: <Icon name="users-02" variant="duo" />,
      subMenu: [
        { id: 'colaboradores', label: 'Colaboradores' },
        { id: 'hierarquia', label: 'Organograma' },
      ],
    },
    { id: 'minha-carreira', label: 'Minha Carreira', icon: <Icon name="compass-03" variant="duo" /> },
    {
      id: 'feedback', label: 'Feedback', icon: <Icon name="message-circle-01" variant="duo" />,
      subMenu: [
        {
          id: 'feedbacks-group', label: 'Feedbacks',
          children: [
            { id: 'fb-recebidos', label: 'Recebidos' },
            { id: 'fb-oferecidos', label: 'Oferecidos' },
            { id: 'fb-solicitados', label: 'Solicitados' },
            { id: 'fb-respondidos', label: 'Respondidos' },
            { id: 'fb-empresa', label: 'Da empresa' },
          ],
        },
        {
          id: 'resultados-fb', label: 'Resultados',
          children: [
            { id: 'fb-relatorios', label: 'Relatórios' },
          ],
        },
        { id: 'assinaturas', label: 'Assinaturas' },
      ],
    },
    {
      id: 'desempenho', label: 'Desempenho', icon: <Icon name="bar-chart-04" variant="duo" />,
      subMenu: [
        { id: 'avaliacoes', label: 'Avaliações' },
        { id: 'avaliacoes-expressas', label: 'Av. Expressa' },
        { id: 'pdi', label: 'PDI' },
      ],
    },
    { id: 'matrizes', label: 'Matrizes', icon: <Icon name="nine-box-01" variant="duo" /> },
    { id: 'sucessao', label: 'Sucessão', icon: <Icon name="user-plus-01" variant="duo" /> },
    {
      id: 'treinamento', label: 'Treinamento', icon: <Icon name="graduation-hat-01" variant="duo" />,
      subMenu: [
        { id: 'universidade-corporativa', label: 'Uni. Corporativa' },
        { id: 'tr-conteudos', label: 'Conteúdos' },
        { id: 'trilhas', label: 'Trilhas' },
        { id: 'tr-relatorios', label: 'Relatórios' },
        { id: 'facilitador', label: 'Facilitador', badge: 'Novo' },
      ],
    },
    { id: 'pesquisas', label: 'Pesquisas', icon: <Icon name="clipboard-check" variant="duo" /> },
    { id: 'jornada', label: 'Jornada', icon: <Icon name="flag-04" variant="duo" /> },
    { id: 'marketplace', label: 'Marketplace', icon: <Icon name="shopping-bag-03" variant="duo" /> },
    {
      id: 'ouvidoria', label: 'Ouvidoria', icon: <Icon name="headphones-03" variant="duo" />,
      subMenu: [
        { id: 'ouvidoria-resultados', label: 'Resultados' },
        { id: 'ouvidoria-tickets', label: 'Tickets' },
      ],
    },
  ],
  footerNavItems: [],
};
