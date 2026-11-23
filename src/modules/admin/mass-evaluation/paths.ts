/* Raiz do módulo · `desempenho` → `performance` e `avaliacao-massa` →
   `mass-evaluation` no registry (`src/config/navigation/routes.ts`). As rotas
   abaixo dela são internas e não precisam de slug.

   Esta PR só monta o acompanhamento. Os helpers do formulário, do fluxo guiado
   e da tela de responder (`formPath`, `builderPath`, `answerPath`, `editPath`,
   `templateEditorPath` e os prefixos deles) vieram junto na cópia da réplica e
   não tinham consumidor aqui · voltam com as telas que os usam. */
export const BASE_PATH = '/performance/mass-evaluation';

/** Lista do Gestor e do Colaborador · Avaliações do Desempenho, não a gestão da Massa (só admin). */
export const MEMBER_LIST_PATH = '/performance/evaluations';
