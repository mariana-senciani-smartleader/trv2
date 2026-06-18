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

export interface Colaborador {
  id: string;
  name: string;
  role: string; // "Product Design, Design"
  unidade: string; // "São Paulo · Morumbi"
  /* Campos pra filter sidebar · matches Figma "Hierarquia, Líderes, Cargos,
     Nível de cargo, Áreas, Unidades, Regionais, Diretorias, Células, Turnos,
     Tempo de casa". */
  hierarquia: string;
  lider: string;
  cargo: string;
  nivelCargo: string;
  area: string;
  regional: string;
  diretoria: string;
  celula: string;
  turno: string;
  tempoCasa: string; // bucket: '< 1 ano' | '1-3 anos' | '3-5 anos' | '> 5 anos'
  avatarInitials: string;
  avatarColor?: string;
}

export interface Facilitador {
  colaboradorId: string;
  etapas: string[]; // FacilitadorEtapa.id[]
}
