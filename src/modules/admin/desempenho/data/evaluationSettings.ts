import type { EvaluationSettings, SettingSection } from '../types';

/**
 * Definição declarativa do modal de Configurações do ciclo avaliativo · cada
 * item declara seu controle e a copy. Item novo é uma entrada aqui, sem
 * condicional na UI.
 *
 * Só configuração de exibição · as permissões de avaliação vivem no modal
 * Configurar Permissões do Setup (`src/modules/admin/setup`), na aba Avaliações.
 */
export const SETTING_SECTIONS: SettingSection[] = [
  {
    id: 'display',
    items: [
      {
        key: 'show-performance-scale',
        control: 'toggle',
        title: 'Exibir escala de desempenho nos indicadores de avaliação',
        description:
          'Exibe a escala de desempenho nos indicadores de avaliação. Afeta os indicadores em relatórios de avaliações, matrizes e perfil individual.',
      },
    ],
  },
];

/** Todo toggle começa ligado (default do produto). */
export const DEFAULT_EVALUATION_SETTINGS: EvaluationSettings = {
  toggles: Object.fromEntries(
    SETTING_SECTIONS.flatMap((section) => section.items.map((item) => [item.key, true])),
  ),
};
