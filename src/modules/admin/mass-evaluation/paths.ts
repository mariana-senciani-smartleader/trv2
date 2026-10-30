/* Raiz do módulo · `desempenho` → `performance` e `avaliacao-massa` →
   `mass-evaluation` no registry (`src/config/navigation/routes.ts`). As rotas
   abaixo dela são internas e não precisam de slug. */
export const BASE_PATH = '/performance/mass-evaluation';

/** Lista do Gestor e do Colaborador · Avaliações do Desempenho, não a gestão da Massa (só admin). */
export const MEMBER_LIST_PATH = '/performance/evaluations';

export type FormTab = 'configuration' | 'competences' | 'participants';

export function formPath(id: string, tab: FormTab = 'configuration'): string {
  return `${BASE_PATH}/${id}/${tab}`;
}

/** Tela cheia do avaliador · montada fora do AppShell pelo App.tsx. */
export const ANSWER_PREFIX = `${BASE_PATH}/answer/`;

export function answerPath(id: string): string {
  return `${ANSWER_PREFIX}${id}`;
}

/** Fluxo guiado (apresentação "Nova") · tela cheia, montada fora do AppShell pelo App.tsx. */
export const BUILDER_PREFIX = `${BASE_PATH}/builder/`;

export function builderPath(id: string, step: string = 'general'): string {
  return `${BUILDER_PREFIX}${id}/${step}`;
}

export const BUILDER_NEW_PATH = `${BUILDER_PREFIX}new`;

/** Edição da configuração de um modelo · mesmo fluxo guiado, sem participantes e revisão. */
export function templateEditorPath(id: string, step: string = 'general'): string {
  return `${BUILDER_PREFIX}templates/${id}/${step}`;
}

/** Volta à abertura com "Usar um modelo" marcado e o painel de modelos aberto. */
export const BUILDER_TEMPLATES_PATH = `${BUILDER_NEW_PATH}?templates=open`;

/** Para onde "Editar" leva, conforme a apresentação escolhida. */
export function editPath(id: string, presentation: 'current' | 'new'): string {
  return presentation === 'new' ? builderPath(id, 'review') : formPath(id);
}
