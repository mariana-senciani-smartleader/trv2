import type { FacilitadorEtapa } from './facilitadores-types';

/* 6 etapas · matches Figma 40-3913/42-7349 (Definição de etapas).
   Phase futura · substitui esse array por etapas reais consumidas do Step 3
   (Workflow), via leitura do NovaVagaState. */
export const FACILITADOR_ETAPAS: FacilitadorEtapa[] = [
  { id: 'triagem', label: 'Triagem' },
  { id: 'bate-papo-rh', label: 'Bate papo com RH' },
  { id: 'entrevista-gestor', label: 'Entrevista com Gestor' },
  { id: 'teste-tecnico', label: 'Teste técnico' },
  { id: 'oferta-final', label: 'Oferta final' },
  { id: 'aprovados', label: 'Aprovados' },
];

export function getEtapaLabel(id: string): string {
  return FACILITADOR_ETAPAS.find((e) => e.id === id)?.label ?? id;
}
