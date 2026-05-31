import type { NavigationConfig } from './types';
import {
  InicioIcon,
  OkrIcon,
  OkrModuleIcon,
  FeedbackIcon,
  TreinamentoIcon,
} from '../icons/sideMenuIcons';

export const collaboratorNav: NavigationConfig = {
  mainNavItems: [
    { id: 'inicio', label: 'Inicio', icon: <InicioIcon /> },
    {
      id: 'metas', label: 'Metas', icon: <OkrIcon />,
      subMenu: [
        {
          id: 'metas-group', label: 'Metas',
          children: [
            { id: 'metas-lista', label: 'Lista' },
            { id: 'metas-pendencias', label: 'Pendências' },
          ],
        },
      ],
    },
    { id: 'okr', label: 'OKR', icon: <OkrModuleIcon /> },
    {
      id: 'feedback', label: 'Feedback', icon: <FeedbackIcon />,
      subMenu: [
        {
          id: 'feedbacks-group', label: 'Feedbacks',
          children: [
            { id: 'fb-oferecidos', label: 'Oferecidos' },
            { id: 'fb-solicitados', label: 'Solicitados' },
          ],
        },
      ],
    },
    {
      id: 'treinamento', label: 'Treinamento', icon: <TreinamentoIcon />,
      subMenu: [
        { id: 'turmas', label: 'Turmas' },
        { id: 'trilhas', label: 'Trilhas' },
      ],
    },
  ],
  footerNavItems: [],
};
