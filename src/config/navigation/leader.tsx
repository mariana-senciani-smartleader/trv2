import { Icon } from '@smartleader/ui';
import type { NavigationConfig } from './types';
import {
  InicioIcon,
  JornadaIcon,
  MarketplaceIcon,
  EquipeIcon,
  OkrIcon,
  FeedbackIcon,
  DesempenhoIcon,
  TreinamentoIcon,
  PesquisaIcon,
} from '../icons/sideMenuIcons';

export const leaderNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <InicioIcon /> },
    { id: 'jornada', label: 'Jornada', icon: <JornadaIcon /> },
    { id: 'marketplace', label: 'Marketplace', icon: <MarketplaceIcon /> },
    {
      id: 'equipe', label: 'Equipe', icon: <EquipeIcon />,
      subMenu: [
        { id: 'colaboradores', label: 'Colaboradores' },
        { id: 'matrizes', label: 'Matrizes' },
        { id: 'hierarquia', label: 'Hierarquia' },
        { id: 'reunioes', label: 'Reuniões', badge: 'Novo' },
      ],
    },
    {
      id: 'metas', label: 'Metas', icon: <OkrIcon />,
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
      id: 'feedback', label: 'Feedback', icon: <FeedbackIcon />,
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
      id: 'desempenho', label: 'Desempenho', icon: <DesempenhoIcon />,
      subMenu: [
        { id: 'avaliacao-formal', label: 'Avaliação Formal' },
        {
          id: 'avaliacoes-expressas', label: 'Avaliação Expressas',
          children: [
            { id: 'ae-dashboard', label: 'Dashboard' },
            { id: 'ae-avaliacoes', label: 'Avaliações' },
            { id: 'ae-pendentes', label: 'Avaliações pendentes' },
          ],
        },
        { id: 'pdi', label: 'PDI' },
      ],
    },
    {
      id: 'treinamento', label: 'Treinamento', icon: <TreinamentoIcon />,
      subMenu: [
        { id: 'tr-conteudos', label: 'Conteúdos' },
        { id: 'trilhas', label: 'Trilhas' },
        { id: 'tr-relatorios', label: 'Relatórios' },
        { id: 'facilitador', label: 'Facilitador', badge: 'Novo' },
        { id: 'atividades-presenciais', label: 'Atividades Presenciais' },
      ],
    },
    { id: 'pesquisas', label: 'Pesquisas', icon: <PesquisaIcon /> },
  ],
  footerNavItems: [
    {
      id: 'smartboarding',
      label: 'Smartboarding',
      icon: <Icon name="heart-hand" variant="duo" />,
    },
  ],
};
