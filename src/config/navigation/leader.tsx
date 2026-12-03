import { Icon } from '@smartleader/ui';
import type { NavigationConfig } from './types';
import { UNIVERSITY_ENABLED } from '../features';

export const leaderNav: NavigationConfig = {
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
      ],
    },
    {
      id: 'feedback', label: 'Feedback', icon: <Icon name="message-circle-01" variant="single" strokeWidth={1.5} />,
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
      id: 'desempenho', label: 'Desempenho', icon: <Icon name="bar-chart-04" variant="single" strokeWidth={1.5} />,
      subMenu: [
        { id: 'avaliacoes', label: 'Avaliações' },
        { id: 'avaliacoes-expressas', label: 'Av. Expressa' },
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
      id: 'treinamento', label: 'Treinamento', icon: <Icon name="graduation-hat-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        /* Universidade Corporativa desligada no protótipo · ver src/config/features.ts */
        ...(UNIVERSITY_ENABLED ? [{ id: 'universidade-corporativa', label: 'Uni. Corporativa' }] : []),
        { id: 'tr-conteudos', label: 'Conteúdos' },
        { id: 'trilhas', label: 'Trilhas' },
        { id: 'tr-relatorios', label: 'Relatórios' },
        { id: 'facilitador', label: 'Facilitador', badge: 'Novo' },
      ],
    },
    { id: 'pesquisas', label: 'Pesquisas', icon: <Icon name="clipboard-check" variant="single" strokeWidth={1.5} /> },
    {
      id: 'gamificacao', label: 'Gamificação', icon: <Icon name="trophy-01" variant="single" strokeWidth={1.5} />,
      subMenu: [
        { id: 'jornada', label: 'Jornada' },
        { id: 'marketplace', label: 'Marketplace' },
      ],
    },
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
