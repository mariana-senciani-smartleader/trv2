/* Types · Step 4 Facilitadores.
   Colaborador · funcionário da empresa que aparece na tabela do modal.
   Facilitador · colaborador selecionado pra atuar no processo · tem etapas.
   FacilitadorEtapa · etapa do processo (Triagem, Entrevista, etc).

   Stages mocados nesse phase · futuro phase pluga as etapas reais do Workflow
   (Step 3) e remove o dataset mocado. */

export interface FacilitadorEtapa {
  id: string;
  label: string;
}

/* Colaborador foi movido pra `src/data/orgSegmentation.ts` (compartilhado
   com a segmentação de academias da Universidade). Re-exportado aqui pra
   manter os imports existentes do módulo Recrutamento intactos. */
export type { Colaborador } from '../../../../data/orgSegmentation';

export interface Facilitador {
  colaboradorId: string;
  etapas: string[]; // FacilitadorEtapa.id[]
}
