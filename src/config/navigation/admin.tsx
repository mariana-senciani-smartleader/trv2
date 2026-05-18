import type { NavigationConfig } from './types';
import {
  InicioIcon,
  JornadaIcon,
  MarketplaceIcon,
  EquipeIcon,
  OkrIcon,
  DesempenhoIcon,
  FeedbackIcon,
  TreinamentoIcon,
  SucessaoIcon,
  PesquisaIcon,
  SmartappsIcon,
  SmartBoardingIcon,
} from '../icons/sideMenuIcons';

export const adminNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <InicioIcon /> },
    {
      id: 'jornada', label: 'Jornada', icon: <JornadaIcon />,
      subMenu: [
        { id: 'jornada-ciclos', label: 'Ciclos' },
        { id: 'jornada-moeda', label: 'Configurar Moeda' },
      ],
    },
    { id: 'marketplace', label: 'Marketplace', icon: <MarketplaceIcon /> },
    {
      id: 'equipe', label: 'Equipe', icon: <EquipeIcon />,
      subMenu: [
        { id: 'colaboradores', label: 'Colaboradores' },
        { id: 'matrizes', label: 'Matrizes' },
        { id: 'hierarquia', label: 'Hierarquia' },
        { id: 'turnover', label: 'Turnover' },
        { id: 'recrutamento', label: 'Recrutamento', badge: 'Novo' },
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
      id: 'desempenho', label: 'Desempenho', icon: <DesempenhoIcon />,
      subMenu: [
        { id: 'formularios', label: 'Formulários' },
        { id: 'avaliacoes', label: 'Avaliações' },
        { id: 'avaliacao-massa', label: 'Avaliação em Massa', badge: 'Novo' },
        {
          id: 'avaliacoes-expressas', label: 'Avaliações Expressas',
          children: [
            { id: 'ae-dashboard', label: 'Dashboard' },
            { id: 'ae-avaliacoes', label: 'Avaliações' },
            { id: 'ae-pendentes', label: 'Avaliações pendentes' },
            { id: 'ae-automatizadas', label: 'Avaliações automatizadas' },
            { id: 'ae-configuracoes', label: 'Configurações' },
          ],
        },
        { id: 'pdi', label: 'PDI' },
      ],
    },
    {
      id: 'treinamento', label: 'Treinamento', icon: <TreinamentoIcon />,
      subMenu: [
        {
          id: 'resultados-tr', label: 'Resultados',
          children: [
            { id: 'tr-overview', label: 'Overview' },
            { id: 'tr-relatorios', label: 'Relatórios' },
          ],
        },
        { id: 'turmas', label: 'Turmas' },
        {
          id: 'conteudos-group', label: 'Conteúdos',
          children: [
            { id: 'tr-conteudos', label: 'Conteúdos' },
            { id: 'tr-validacoes', label: 'Validações' },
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
      ],
    },
    { id: 'sucessao', label: 'Sucessão', icon: <SucessaoIcon /> },
    { id: 'pesquisas', label: 'Pesquisas', icon: <PesquisaIcon /> },
  ],
  footerNavItems: [
    { id: 'smartapps', label: 'Smartapps', icon: <SmartappsIcon /> },
    { id: 'smartboarding', label: 'Smartboarding', icon: <SmartBoardingIcon /> },
  ],
};
